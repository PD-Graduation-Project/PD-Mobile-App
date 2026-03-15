import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import TestSelectionScreen from '@/components/screens/TestSelectionScreen';
import { useTestsStore } from '@/store/testsStore';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { useGroup, useGroups } from '@/hooks/useTests';
import { apiClient } from '@/services/apiClient';
import { queryClient } from '@/providers/QueryProvider';
import type { TestSession } from '@/types/api';

// Map backend test_type → local store test id
const TEST_TYPE_TO_ID: Record<TestSession['test_type'], string> = {
  drawing: 'spiral-test',
  voice: 'speech-test',
  tremor: 'tremor-test',
};

/**
 * Accepted search params:
 *   mode = 'new'      → always create a fresh group
 *   mode = 'continue'  → resume the latest in-progress / pending group from backend
 *   (missing)          → same as 'continue'
 */
export default function TestSelection() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const effectiveMode = mode === 'new' ? 'new' : 'continue';

  const resetAllTests = useTestsStore((s) => s.resetAllTests);
  const completeTest = useTestsStore((s) => s.completeTest);
  const startTest = useTestsStore((s) => s.startTest);

  const groupId = useActiveGroupStore((s) => s.groupId);
  const isCreating = useActiveGroupStore((s) => s.isCreating);
  const setGroupId = useActiveGroupStore((s) => s.setGroupId);
  const setCreating = useActiveGroupStore((s) => s.setCreating);
  const setError = useActiveGroupStore((s) => s.setError);
  const clearGroup = useActiveGroupStore((s) => s.clearGroup);

  // Track whether the initial setup effect has run so it doesn't re-fire on
  // every React Query refetch of the group data.
  const didSetup = useRef(false);

  // ── Fetch backend data ──────────────────────────────────────────────
  // For 'continue' mode: get the latest group from the backend
  const { data: groupsData, isLoading: groupsLoading } = useGroups({ per_page: 1 });
  const latestGroup = groupsData?.data.groups?.[0] ?? null;

  // For both modes: once we have a groupId, fetch its full data (tests etc.)
  const { data: activeGroup } = useGroup(groupId);

  // ── Android back button ─────────────────────────────────────────────
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.replace('/(app)/home');
      return true;
    });
    return () => sub.remove();
  }, [router]);

  // ── Resolve which group to use ──────────────────────────────────────
  useEffect(() => {
    // Don't re-run after initial setup completes
    if (didSetup.current) return;
    // Wait until the groups query finishes loading
    if (groupsLoading) return;
    // Don't run if we're already in the middle of creating a group
    if (isCreating) return;

    if (effectiveMode === 'new') {
      // User explicitly wants a new group (pressed the + button)
      didSetup.current = true;
      resetAllTests(); // resets tests + clears groupId internally
      createNewGroup();
      return;
    }

    // mode === 'continue'
    if (latestGroup && (latestGroup.status === 'pending' || latestGroup.status === 'in_progress')) {
      // Resume existing in-progress group
      didSetup.current = true;
      setGroupId(latestGroup.id);
      syncBackendTests(latestGroup.tests ?? []);
    } else {
      // No in-progress group exists — create a fresh one
      didSetup.current = true;
      resetAllTests();
      createNewGroup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupsLoading, latestGroup, effectiveMode, isCreating]);

  // ── When activeGroup data arrives (or updates), keep local store in sync ──
  useEffect(() => {
    if (!activeGroup?.tests) return;
    syncBackendTests(activeGroup.tests);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroup]);

  // ── Helpers ─────────────────────────────────────────────────────────
  const createNewGroup = useCallback(() => {
    setCreating(true);
    apiClient.groups
      .create()
      .then((group) => {
        setGroupId(group.id);
        // Invalidate groups cache so home screen picks up the new group immediately
        queryClient.invalidateQueries({ queryKey: ['groups'] });
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to create test group';
        setError(msg);
      });
  }, [setCreating, setGroupId, setError]);

  const syncBackendTests = useCallback(
    (tests: TestSession[]) => {
      for (const test of tests) {
        const localId = TEST_TYPE_TO_ID[test.test_type];
        if (!localId) continue;

        if (test.status === 'completed') {
          completeTest(localId, {});
        } else if (test.status === 'pending' || test.status === 'in_progress') {
          startTest(localId);
        }
      }
    },
    [completeTest, startTest]
  );

  // ── Navigation handlers ─────────────────────────────────────────────
  const handleStartTest = (testId: string) => {
    const testRoutes: Record<string, string> = {
      'spiral-test': '/tests/spiral-test',
      'speech-test': '/tests/speech-test',
      'tremor-test': '/tests/tremor-test',
    };
    const route = testRoutes[testId];
    if (route) {
      router.push(route as any);
    }
  };

  return (
    <TestSelectionScreen
      onBack={() => router.replace('/(app)/home')}
      onStartTest={handleStartTest}
      onViewResults={() => router.push('./results')}
    />
  );
}
