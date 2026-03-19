import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import TestSelectionScreen from '@/components/screens/TestSelectionScreen';
import { useTestsStore } from '@/store/testsStore';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { useGroup, useGroups, useResetTest } from '@/hooks/useTests';
import { apiClient } from '@/services/apiClient';
import { queryClient } from '@/providers/QueryProvider';
import type { TestSession, TestStatus } from '@/types/api';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';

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
  const resetTest = useTestsStore((s) => s.resetTest);

  const groupId = useActiveGroupStore((s) => s.groupId);
  const isCreating = useActiveGroupStore((s) => s.isCreating);
  const groupError = useActiveGroupStore((s) => s.error);
  const setGroupId = useActiveGroupStore((s) => s.setGroupId);
  const setCreating = useActiveGroupStore((s) => s.setCreating);
  const setError = useActiveGroupStore((s) => s.setError);
  const clearGroup = useActiveGroupStore((s) => s.clearGroup);

  // Local loading state to track if we're waiting for initial setup
  const [isInitializing, setIsInitializing] = useState(true);

  // Track whether the initial setup effect has run so it doesn't re-fire on
  // every React Query refetch of the group data.
  const didSetup = useRef(false);

  // ── Fetch backend data ──────────────────────────────────────────────
  // For 'continue' mode: get the latest group from the backend
  const {
    data: groupsData,
    isLoading: groupsLoading,
    isError: groupsError,
  } = useGroups({ per_page: 1 });
  const latestGroup = groupsData?.data.groups?.[0] ?? null;

  // For both modes: once we have a groupId, fetch its full data (tests etc.)
  const { data: activeGroup } = useGroup(groupId);

  // Reset test mutation
  const { mutateAsync: resetTestSession } = useResetTest();

  // Derive session IDs and backend statuses from activeGroup tests
  const { sessionIds, backendStatuses } = useMemo(() => {
    const ids: Record<string, number | null> = {
      'spiral-test': null,
      'speech-test': null,
      'tremor-test': null,
    };
    const statuses: Record<string, TestStatus | null> = {
      'spiral-test': null,
      'speech-test': null,
      'tremor-test': null,
    };

    if (activeGroup?.tests) {
      for (const test of activeGroup.tests) {
        const localId = TEST_TYPE_TO_ID[test.test_type];
        if (localId) {
          ids[localId] = test.id;
          statuses[localId] = test.status;
        }
      }
    }
    return { sessionIds: ids, backendStatuses: statuses };
  }, [activeGroup]);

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
    // Wait until the groups query finishes loading (or has an error)
    if (groupsLoading) return;
    // Don't run if we're already in the middle of creating a group
    if (isCreating) return;

    if (effectiveMode === 'new') {
      // User explicitly wants a new group (pressed the + button)
      didSetup.current = true;
      setIsInitializing(true);
      resetAllTests(); // resets tests + clears groupId internally
      createNewGroup();
      return;
    }

    // mode === 'continue'
    if (latestGroup && (latestGroup.status === 'pending' || latestGroup.status === 'in_progress')) {
      // Resume existing in-progress group
      didSetup.current = true;
      setIsInitializing(false);
      setGroupId(latestGroup.id);
      syncBackendTests(latestGroup.tests ?? []);
    } else {
      // No in-progress group exists — create a fresh one
      didSetup.current = true;
      setIsInitializing(true);
      resetAllTests();
      createNewGroup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupsLoading, latestGroup, effectiveMode, isCreating]);

  // Track when group is ready
  useEffect(() => {
    if (groupId && isInitializing) {
      setIsInitializing(false);
    }
  }, [groupId, isInitializing]);

  // ── When activeGroup data arrives (or updates), keep local store in sync ──
  useEffect(() => {
    if (!activeGroup?.tests) return;
    syncBackendTests(activeGroup.tests);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroup]);

  // ── Helpers ─────────────────────────────────────────────────────────
  const createNewGroup = useCallback(() => {
    setCreating(true);
    setIsInitializing(true);
    apiClient.groups
      .create()
      .then((group) => {
        setGroupId(group.id);
        setIsInitializing(false);
        // Invalidate groups cache so home screen picks up the new group immediately
        queryClient.invalidateQueries({ queryKey: ['groups'] });
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to create test group';
        setError(msg);
        setIsInitializing(false);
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
  const handleStartTest = async (testId: string) => {
    // If no groupId, create a new group first
    if (!groupId) {
      setIsInitializing(true);
      try {
        const group = await apiClient.groups.create();
        setGroupId(group.id);
        queryClient.invalidateQueries({ queryKey: ['groups'] });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to create test group';
        setError(msg);
        setIsInitializing(false);
        return;
      }
    }

    const testRoutes: Record<string, string> = {
      'spiral-test': '/tests/spiral-test',
      'speech-test': '/tests/speech-test',
      'tremor-test': '/tests/tremor-test',
    };
    const route = testRoutes[testId];
    if (route) {
      const sessionId = sessionIds[testId];
      if (sessionId) {
        router.push({
          pathname: route as any,
          params: { testSessionId: String(sessionId) },
        });
      } else {
        router.push(route as any);
      }
    }
  };

  const handleRetry = async (testId: string) => {
    const sessionId = sessionIds[testId];
    if (!sessionId) {
      Alert.alert('Error', 'No test session found to reset');
      return;
    }

    const testName =
      testId === 'spiral-test' ? 'Spiral Drawing' : testId === 'speech-test' ? 'Voice' : 'Tremor';
    const isRedo = backendStatuses[testId] === 'completed';

    Alert.alert(
      isRedo ? 'Redo Test?' : 'Retry Test?',
      `This will reset your ${testName} test and allow you to try again.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isRedo ? 'Redo' : 'Retry',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetTestSession(sessionId);
              resetTest(testId);
              await queryClient.invalidateQueries({ queryKey: ['groups', groupId] });
              await queryClient.invalidateQueries({ queryKey: ['groups'] });
            } catch (err) {
              const msg = err instanceof Error ? err.message : 'Failed to reset test';
              Alert.alert('Error', msg);
            }
          },
        },
      ]
    );
  };

  // Show loading while initializing
  if (isInitializing || groupsLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Colors.surface,
        }}>
        <ActivityIndicator size="large" color={Colors.primary[500]} />
        <AppText style={{ marginTop: 16, color: Colors.text.secondary }}>
          {isCreating ? 'Creating test session...' : 'Loading...'}
        </AppText>
      </View>
    );
  }

  // Show error if group creation failed
  if (groupError) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Colors.surface,
          padding: 24,
        }}>
        <AppText style={{ color: Colors.red[500], textAlign: 'center', marginBottom: 16 }}>
          {groupError}
        </AppText>
        <AppText
          style={{ color: Colors.primary[500] }}
          onPress={() => {
            clearGroup();
            didSetup.current = false;
            setIsInitializing(true);
            createNewGroup();
          }}>
          Tap to retry
        </AppText>
      </View>
    );
  }

  return (
    <TestSelectionScreen
      onBack={() => router.replace('/(app)/home')}
      onStartTest={handleStartTest}
      onViewResults={() => router.push('./results')}
      backendStatuses={backendStatuses}
      onRetry={handleRetry}
    />
  );
}
