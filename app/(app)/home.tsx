import { useRouter } from 'expo-router';
import HomeScreen from '@/components/screens/HomeScreen';
import { useGroups } from '@/hooks/useTests';
import { useUser } from '@/hooks/useUser';
import { useTestsStore } from '@/store/testsStore';

export default function Home() {
  const router = useRouter();

  const { data: userData } = useUser();
  const displayName = userData?.email?.split('@')[0] || 'User';

  // Check if the user has completed all 3 tests locally but the backend
  // hasn't caught up yet (ESP32 delay) — if so, poll until status flips.
  const allLocalTestsDone = useTestsStore((s) => s.areAllTestsCompleted)();

  // Fetch the most recent group — source of truth for button state.
  // Poll every 3 s when we're waiting for the backend to mark the group
  // as completed (e.g. waiting for the ESP32 tremor upload to finish).
  const { data: groupsData } = useGroups({ per_page: 1 }, allLocalTestsDone ? 3000 : undefined);
  const latestGroup = groupsData?.data.groups?.[0] ?? null;

  const latestRisk =
    latestGroup?.overall_score != null
      ? latestGroup.overall_score * 100 >= 85
        ? 'Low'
        : latestGroup.overall_score * 100 >= 70
          ? 'Medium'
          : 'High'
      : null;

  // How many tests are done in the latest group (from backend, not local store)
  const backendCompletedCount =
    latestGroup?.tests?.filter((t) => t.status === 'completed').length ?? 0;

  // Group states
  const hasAnyGroup = latestGroup !== null;
  const lastGroupCompleted = latestGroup?.status === 'completed';

  // Continue button label
  const continueLabel = !hasAnyGroup
    ? 'Start First Test'
    : lastGroupCompleted
      ? 'View Last Test'
      : backendCompletedCount > 0
        ? 'Continue Tests'
        : 'Start Tests';

  // + button: only shown when there's at least one group, only enabled when completed
  const showNewGroupButton = hasAnyGroup;
  const newGroupEnabled = lastGroupCompleted;

  const handleContinueOrView = () => {
    router.push({ pathname: '/test-selection', params: { mode: 'continue' } });
  };

  const handleStartNewGroup = () => {
    router.push({ pathname: '/test-selection', params: { mode: 'new' } });
  };

  return (
    <HomeScreen
      userName={displayName}
      latestRisk={latestRisk}
      continueLabel={continueLabel}
      showNewGroupButton={showNewGroupButton}
      newGroupEnabled={newGroupEnabled}
      onContinueTest={handleContinueOrView}
      onStartNewGroup={handleStartNewGroup}
      onViewHistory={() => router.push('/history')}
      onSettings={() => router.push('/settings')}
    />
  );
}
