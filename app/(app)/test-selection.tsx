import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import TestSelectionScreen from '@/components/screens/TestSelectionScreen';
import AlertModal from '@/components/ui/AlertModal';
import { useTestsStore } from '@/store/testsStore';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { useGroup, useGroups, useResetTest } from '@/hooks/useTests';
import { apiClient } from '@/services/apiClient';
import { queryClient } from '@/providers/QueryProvider';
import type { TestSession, TestStatus } from '@/types/api';

const TEST_TYPE_TO_ID: Record<TestSession['test_type'], string> = {
  drawing: 'spiral-test',
  voice: 'speech-test',
  tremor: 'tremor-test',
};

export default function TestSelection() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const effectiveMode = mode === 'new' ? 'new' : 'continue';

  const resetAllTests = useTestsStore((s) => s.resetAllTests);
  const completeTest = useTestsStore((s) => s.completeTest);
  const startTest = useTestsStore((s) => s.startTest);
  const resetTest = useTestsStore((s) => s.resetTest);

  const groupId = useActiveGroupStore((s) => s.groupId);
  const setGroupId = useActiveGroupStore((s) => s.setGroupId);

  const didSetup = useRef(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    actions: { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger' }[];
    onDismiss?: () => void;
  } | null>(null);

  const { data: groupsData } = useGroups({ per_page: 1 });
  const latestGroup = groupsData?.data?.groups?.[0] ?? null;

  const { data: activeGroup } = useGroup(groupId);

  const { mutateAsync: resetTestSession } = useResetTest();

  useEffect(() => {
    didSetup.current = false;
  }, [mode]);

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

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.replace('/(app)/home');
      return true;
    });
    return () => sub.remove();
  }, [router]);

  useEffect(() => {
    if (didSetup.current) return;
    didSetup.current = true;

    if (effectiveMode === 'new') {
      setGroupId(0);
      void resetAllTests();
      return;
    }

    // continue mode - load existing group if in progress
    if (latestGroup && (latestGroup.status === 'pending' || latestGroup.status === 'in_progress')) {
      setGroupId(latestGroup.id);
      syncBackendTests(latestGroup.tests ?? []);
    }
  }, [latestGroup, effectiveMode]);

  useEffect(() => {
    if (!activeGroup?.tests) return;
    syncBackendTests(activeGroup.tests);
  }, [activeGroup]);

  const createGroup = useCallback(() => {
    apiClient.groups
      .create()
      .then((group) => {
        setGroupId(group.id);
        queryClient.invalidateQueries({ queryKey: ['groups'] });
      })
      .catch((err) => {
        console.error('Failed to create group:', err);
      });
  }, [setGroupId]);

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

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ['groups'] });
      if (groupId) {
        await queryClient.invalidateQueries({ queryKey: ['groups', groupId] });
      }
      await queryClient.refetchQueries({ queryKey: ['groups'] });
      if (groupId) {
        const group = (await queryClient.fetchQuery({ queryKey: ['groups', groupId] })) as any;
        if (group?.tests) {
          syncBackendTests(group.tests);
        }
      }
    } catch (err) {
      console.error('Failed to refresh:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, [groupId, syncBackendTests]);

  const handleStartTest = async (testId: string) => {
    if (!groupId) {
      const group = await apiClient.groups.create();
      setGroupId(group.id);
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    }

    const testRoutes: Record<string, string> = {
      'spiral-test': '/tests/spiral-test',
      'speech-test': '/tests/speech-test',
      'tremor-test': '/tests/tremor-test',
    };
    const route = testRoutes[testId];
    if (!route) return;

    const sessionId = sessionIds[testId];
    if (sessionId) {
      router.push({ pathname: route as any, params: { testSessionId: String(sessionId) } });
    } else {
      router.push(route as any);
    }
  };

  const handleRetry = async (testId: string) => {
    const sessionId = sessionIds[testId];
    if (!sessionId) {
      setModalConfig({
        visible: true,
        title: 'Error',
        message: 'No test session found to reset',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
      return;
    }

    const testName =
      testId === 'spiral-test' ? 'Spiral Drawing' : testId === 'speech-test' ? 'Voice' : 'Tremor';
    const isRedo = backendStatuses[testId] === 'completed';

    setModalConfig({
      visible: true,
      title: isRedo ? 'Redo Test?' : 'Retry Test?',
      message: `This will reset your ${testName} test and allow you to try again.`,
      actions: [
        {
          label: 'Cancel',
          onPress: () => setModalConfig(null),
          variant: 'outline',
        },
        {
          label: isRedo ? 'Redo' : 'Retry',
          onPress: async () => {
            setModalConfig(null);
            try {
              await resetTestSession({ testId: sessionId });
              resetTest(testId);
              await queryClient.invalidateQueries({ queryKey: ['groups', groupId] });
              await queryClient.invalidateQueries({ queryKey: ['groups'] });
            } catch (err) {
              const msg = err instanceof Error ? err.message : 'Failed to reset test';
              setModalConfig({
                visible: true,
                title: 'Error',
                message: msg,
                actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
              });
            }
          },
          variant: 'danger',
        },
      ],
    });
  };

  return (
    <>
      <TestSelectionScreen
        onBack={() => router.replace('/(app)/home')}
        onStartTest={handleStartTest}
        onViewResults={() => router.push('./results')}
        backendStatuses={backendStatuses}
        onRetry={handleRetry}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      {modalConfig && (
        <AlertModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          actions={modalConfig.actions}
          onDismiss={() => modalConfig?.onDismiss?.()}
        />
      )}
    </>
  );
}
