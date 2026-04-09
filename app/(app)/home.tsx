import { useRouter } from 'expo-router';
import HomeScreen from '@/components/screens/HomeScreen';
import { useGroups } from '@/hooks/useTests';
import { useUser } from '@/hooks/useUser';
import { useQuestionnaire } from '@/hooks/useQuestionnaire';
import { useTestsStore } from '@/store/testsStore';
import type { User } from '@/types/api';

function isProfileComplete(user: User | undefined): boolean {
  if (!user) return false;
  return user.age != null && user.height != null && user.weight != null && user.gender != null;
}

export default function Home() {
  const router = useRouter();

  const { data: userData } = useUser();
  const { data: questionnaireData } = useQuestionnaire();
  const displayName = userData?.email?.split('@')[0] || 'User';

  const profileIncomplete = !isProfileComplete(userData);

  // Check if all 28 questions (Q01-Q28) have been answered
  const qData = questionnaireData?.data;
  const answeredCount = qData
    ? (Object.values(qData) as boolean[]).filter((v) => v !== null).length
    : 0;
  const questionnaireIncomplete = answeredCount < 28;

  // Check if the user has completed all 3 tests locally but the backend
  // hasn't caught up yet (ESP32 delay) — if so, poll until status flips.
  const tests = useTestsStore((s) => s.tests);
  const allLocalTestsDone = Object.values(tests).every((t) => t.status === 'completed');

  // Fetch groups - get enough to check for any completed group
  const { data: groupsData } = useGroups({ per_page: 50 }, allLocalTestsDone ? 3000 : undefined);
  const latestGroup = groupsData?.data?.groups?.[0] ?? null;

  const latestRisk =
    latestGroup?.overall_score != null && !isNaN(latestGroup.overall_score as number)
      ? (1 - (latestGroup.overall_score as number)) * 100 >= 85
        ? 'Low'
        : (1 - (latestGroup.overall_score as number)) * 100 >= 70
          ? 'Medium'
          : 'High'
      : null;

  // How many tests are done in the latest group (from backend, not local store)
  const backendCompletedCount =
    latestGroup?.tests?.filter((t) => t.status === 'completed').length ?? 0;

  // Group states - check if ANY completed group exists
  const hasAnyGroup = (groupsData?.data?.total ?? 0) > 0;
  const hasCompletedGroup =
    groupsData?.data?.groups?.some((g) => g.status === 'completed') ?? false;

  // Continue button label
  const continueLabel = !hasAnyGroup
    ? 'Start First Test'
    : hasCompletedGroup
      ? 'View Last Test'
      : backendCompletedCount > 0
        ? 'Continue Tests'
        : 'Start Tests';

  // + button: only shown when there's at least one completed group
  const showNewGroupButton = hasCompletedGroup;
  const newGroupEnabled = true;

  const handleContinueOrView = () => {
    router.push({
      pathname: '/test-selection',
      params: { mode: 'continue' },
    });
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
      profileIncomplete={profileIncomplete}
      questionnaireIncomplete={questionnaireIncomplete}
      onContinueTest={handleContinueOrView}
      onStartNewGroup={handleStartNewGroup}
      onViewHistory={() => router.push('/history')}
      onSettings={() => router.push('/settings')}
      onCompleteProfile={() => router.push('/profile')}
      onCompleteQuestionnaire={() => router.push('/onboarding')}
    />
  );
}
