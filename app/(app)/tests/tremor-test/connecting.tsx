import { useEffect, useState } from 'react';
import { View, Animated, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';
import { apiClient } from '@/services/apiClient';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import type { TremorConfig } from '@/types/api';

export default function TremorConnecting() {
  const { subtestConfig: rawConfig, testSessionId: rawTestSessionId } = useLocalSearchParams<{
    subtestConfig?: string | string[];
    testSessionId?: string | string[];
  }>();
  const subtestConfig = Array.isArray(rawConfig) ? rawConfig[0] : rawConfig;
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const groupId = useActiveGroupStore((state) => state.groupId);

  const [progress, setProgress] = useState(0);
  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 20;
      setProgress(currentProgress);

      Animated.timing(progressAnim, {
        toValue: currentProgress,
        duration: 300,
        useNativeDriver: false,
      }).start();

      if (currentProgress >= 100) {
        clearInterval(interval);

        setTimeout(async () => {
          try {
            if (!groupId) throw new Error('No active test group - please return to test selection');

            console.log('[Tremor] Creating test session for group:', groupId);

            // Parse the subtest config to build the tremor config object
            let config: TremorConfig = {};
            try {
              const parsed = JSON.parse(subtestConfig ?? '{}') as Record<string, boolean>;
              // Keys arrive as numbers from the config screen; convert to string keys
              config = Object.fromEntries(
                Object.entries(parsed).map(([k, v]) => [String(k), v])
              ) as TremorConfig;
            } catch {
              // fallback: all subtests enabled
            }

            // Use existing reset session when available; otherwise create a new tremor session
            const existingId = testSessionId ? Number(testSessionId) : NaN;
            const sessionId = Number.isFinite(existingId)
              ? existingId
              : (
                  await apiClient.tests.create({
                    group_id: groupId,
                    test_type: 'tremor',
                    config,
                  })
                ).id;

            console.log(
              '[Tremor] Test session created:',
              sessionId,
              'Now sending start command...'
            );

            // Call start endpoint to notify ESP32 device
            await apiClient.tests.start(sessionId);

            console.log('[Tremor] Start command sent successfully');

            router.replace({
              pathname: '/tests/tremor-test/testing',
              params: {
                subtestConfig: subtestConfig ?? '{}',
                testId: String(sessionId),
              },
            });
          } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to start tremor test';
            Alert.alert('Error', msg, [
              {
                text: 'OK',
                onPress: () => {
                  router.dismissAll();
                  router.replace('/(app)/test-selection');
                },
              },
            ]);
          }
        }, 500);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [groupId, progressAnim, subtestConfig, testSessionId]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.connectIconContainer}>
        <Activity size={40} color={Colors.orange[500]} />
      </View>
      <AppText style={styles.title}>Initializing Sensors...</AppText>
      <AppText style={styles.description}>Connecting to motion sensors</AppText>
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <AppText style={styles.progressText}>{progress}%</AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: Colors.surface,
  },
  connectIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.orange[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
    width: '100%',
  },
  progressContainer: {
    width: '100%',
    maxWidth: 280,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.orange[500],
  },
  progressText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
