import { useEffect, useState } from 'react';
import { View, Animated, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity, Wifi, WifiOff } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';
import { apiClient } from '@/services/apiClient';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { useDevices } from '@/hooks/useDevices';
import type { TremorConfig } from '@/types/api';

export default function TremorConnecting() {
  const { subtestConfig: rawConfig, testSessionId: rawTestSessionId } = useLocalSearchParams<{
    subtestConfig?: string | string[];
    testSessionId?: string | string[];
  }>();
  const subtestConfig = Array.isArray(rawConfig) ? rawConfig[0] : rawConfig;
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const groupId = useActiveGroupStore((state) => state.groupId);
  const { data: devices, isLoading: devicesLoading } = useDevices(3000); // Poll every 3 seconds

  const connectedDevice = devices?.find((d) => d.is_connected);

  const [progress, setProgress] = useState(0);
  const [deviceStatus, setDeviceStatus] = useState<'checking' | 'connected' | 'disconnected'>(
    'checking'
  );
  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (devices !== undefined) {
      setDeviceStatus(connectedDevice ? 'connected' : 'disconnected');
    }
  }, [devices, connectedDevice]);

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

            // Parse the subtest config to build the tremor config object
            let config: TremorConfig = {};
            try {
              const parsed = JSON.parse(subtestConfig ?? '{}') as Record<string, boolean>;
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

            // Call start endpoint to notify ESP32 device
            await apiClient.tests.start(sessionId);

            router.replace({
              pathname: '/tests/tremor-test/testing',
              params: {
                subtestConfig: subtestConfig ?? '{}',
                testId: String(sessionId),
              },
            });
          } catch (err: any) {
            // Handle 503 Service Unavailable - no device connected
            if (err?.response?.status === 503 || err?.status === 503) {
              Alert.alert(
                'No Device Connected',
                'Please connect an ESP32 device in Settings before starting the tremor test.',
                [
                  {
                    text: 'Go to Settings',
                    onPress: () => {
                      router.dismissAll();
                      router.replace('/(app)/settings');
                    },
                  },
                  {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => {
                      router.dismissAll();
                      router.replace('/(app)/test-selection');
                    },
                  },
                ]
              );
              return;
            }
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
  }, [groupId, progressAnim, subtestConfig, testSessionId, connectedDevice]);

  const getDeviceStatusIcon = () => {
    if (devicesLoading) {
      return <View style={styles.loadingSpinner} />;
    }
    switch (deviceStatus) {
      case 'connected':
        return <Wifi size={16} color={Colors.green[600]} />;
      case 'disconnected':
        return <WifiOff size={16} color={Colors.red[500]} />;
      default:
        return null;
    }
  };

  const getDeviceStatusText = () => {
    if (devicesLoading) return 'Checking device connection...';
    if (deviceStatus === 'checking') return 'Checking device connection...';
    if (deviceStatus === 'connected' && connectedDevice) {
      return `Connected to ${connectedDevice.name}`;
    }
    return 'No ESP32 device connected';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.connectIconContainer}>
        <Activity size={40} color={Colors.orange[500]} />
      </View>
      <AppText style={styles.title}>Initializing Sensors...</AppText>
      <AppText style={styles.description}>Connecting to motion sensors</AppText>

      <View
        style={[
          styles.deviceStatusCard,
          deviceStatus === 'disconnected' && styles.deviceStatusCardError,
          devicesLoading && { backgroundColor: Colors.neutral[100] },
        ]}>
        {getDeviceStatusIcon()}
        <AppText
          style={[
            styles.deviceStatusText,
            deviceStatus === 'disconnected' && styles.deviceStatusTextError,
          ]}>
          {getDeviceStatusText()}
        </AppText>
      </View>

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
  deviceStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.neutral[100],
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 24,
  },
  deviceStatusCardError: {
    backgroundColor: Colors.red[50],
  },
  deviceStatusText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  deviceStatusTextError: {
    color: Colors.red[600],
  },
  loadingSpinner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.neutral[400],
    borderTopColor: Colors.primary[500],
  },
});
