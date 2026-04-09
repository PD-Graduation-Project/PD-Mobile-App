import { ScrollView, View, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity, Smartphone, Wifi, WifiOff } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';
import { useTestsStore } from '@/store/testsStore';
import { useDevices } from '@/hooks/useDevices';
import { Colors } from '@/constants/Colors';

export default function TremorInstructions() {
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const startTest = useTestsStore((state) => state.startTest);
  const { data: devices, isLoading: devicesLoading } = useDevices(5000); // Poll every 5 seconds
  const connectedDevice = devices?.find((d) => d.is_connected);

  useEffect(() => {
    startTest('tremor-test');
  }, [startTest]);

  const handleStart = () => {
    if (testSessionId) {
      router.push({
        pathname: '/tests/tremor-test/config',
        params: { testSessionId },
      });
      return;
    }
    router.push('/tests/tremor-test/config');
  };

  const handleBack = () => {
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('tremor-test');
    router.back();
  };

  return (
    <Container>
      <AppHeader title="Tremor Measurement" subtitle="Step 1 of 5" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.deviceStatusCard,
            devicesLoading
              ? styles.deviceStatusLoading
              : connectedDevice
                ? styles.deviceStatusConnected
                : styles.deviceStatusDisconnected,
          ]}>
          {devicesLoading ? (
            <>
              <View style={styles.loadingSpinner} />
              <AppText style={styles.deviceStatusTitleLoading}>
                Checking device connection...
              </AppText>
            </>
          ) : connectedDevice ? (
            <>
              <Wifi size={18} color={Colors.green[700]} />
              <View style={styles.deviceStatusTextContainer}>
                <AppText style={styles.deviceStatusTitleConnected}>
                  Connected: {connectedDevice.name}
                </AppText>
                <AppText style={styles.deviceStatusSubtitleConnected}>Ready to start test</AppText>
              </View>
            </>
          ) : (
            <>
              <WifiOff size={18} color={Colors.red[600]} />
              <View style={styles.deviceStatusTextContainer}>
                <AppText style={styles.deviceStatusTitleDisconnected}>No Device Connected</AppText>
                <AppText style={styles.deviceStatusSubtitleDisconnected}>
                  Connect an ESP32 device in Settings
                </AppText>
              </View>
            </>
          )}
        </View>

        <View style={styles.needsCard}>
          <AppText style={styles.needsTitle}>What you&apos;ll need:</AppText>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>Your smartphone (this device)</AppText>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>A comfortable seated position</AppText>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>About 2 minutes of uninterrupted time</AppText>
          </View>
        </View>

        <AppText style={styles.sectionTitle}>Instructions:</AppText>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <AppText style={styles.stepNumberText}>1</AppText>
          </View>
          <View style={styles.stepContent}>
            <AppText style={styles.stepTitle}>Hold your phone</AppText>
            <AppText style={styles.stepDescription}>
              The phone&apos;s motion sensors will detect hand movements and tremors.
            </AppText>
          </View>
        </View>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <AppText style={styles.stepNumberText}>2</AppText>
          </View>
          <View style={styles.stepContent}>
            <AppText style={styles.stepTitle}>Follow the instructions</AppText>
            <AppText style={styles.stepDescription}>
              You&apos;ll be asked to perform simple hand movements and hold positions.
            </AppText>
          </View>
        </View>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <AppText style={styles.stepNumberText}>3</AppText>
          </View>
          <View style={styles.stepContent}>
            <AppText style={styles.stepTitle}>Stay relaxed</AppText>
            <AppText style={styles.stepDescription}>
              Perform movements naturally. The test measures your normal hand stability.
            </AppText>
          </View>
        </View>

        {/* Illustration */}
        <View style={styles.illustrationCard}>
          <Smartphone size={64} color={Colors.orange[500]} style={styles.illustrationIcon} />
          <AppText style={styles.illustrationText}>
            Hold phone comfortably in your dominant hand
          </AppText>
        </View>

        <View style={styles.noteCard}>
          <AppText style={styles.noteText}>
            <AppText style={styles.noteBold}>Note:</AppText> Make sure you&apos;re in a comfortable
            position before starting. The test cannot be paused once begun.
          </AppText>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" onPress={handleStart}>
          <Activity size={20} color={Colors.surface} style={styles.buttonIcon} />
          <AppText style={styles.buttonText}>Start Sensor Test</AppText>
        </Button>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  deviceStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  deviceStatusLoading: {
    backgroundColor: Colors.neutral[100],
    borderWidth: 1.5,
    borderColor: Colors.neutral[300],
  },
  deviceStatusConnected: {
    backgroundColor: Colors.green[50],
    borderWidth: 1.5,
    borderColor: Colors.green[200],
  },
  deviceStatusDisconnected: {
    backgroundColor: Colors.red[50],
    borderWidth: 1.5,
    borderColor: Colors.red[200],
  },
  loadingSpinner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.neutral[400],
    borderTopColor: Colors.primary[500],
  },
  deviceStatusTitleLoading: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  deviceStatusTextContainer: {
    flex: 1,
  },
  deviceStatusTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  deviceStatusTitleConnected: {
    color: Colors.green[800],
  },
  deviceStatusTitleDisconnected: {
    color: Colors.red[700],
  },
  deviceStatusSubtitle: {
    fontSize: 13,
  },
  deviceStatusSubtitleConnected: {
    color: Colors.green[600],
  },
  deviceStatusSubtitleDisconnected: {
    color: Colors.red[600],
  },
  needsCard: {
    backgroundColor: Colors.orange[50],
    borderWidth: 2,
    borderColor: Colors.orange[200],
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  needsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.orange[800],
    marginBottom: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.orange[500],
    marginTop: 6,
    marginRight: 8,
  },
  needsText: {
    flex: 1,
    fontSize: 14,
    color: Colors.orange[800],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 16,
  },
  instructionStep: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    backgroundColor: Colors.orange[500],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  illustrationCard: {
    backgroundColor: Colors.orange[100],
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
    marginBottom: 16,
  },
  illustrationIcon: {
    marginBottom: 12,
  },
  illustrationText: {
    fontSize: 14,
    color: Colors.orange[800],
    textAlign: 'center',
  },
  noteCard: {
    backgroundColor: Colors.yellow[50],
    borderWidth: 2,
    borderColor: Colors.yellow[200],
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  noteText: {
    fontSize: 14,
    color: Colors.yellow[900],
  },
  noteBold: {
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 0,
  },
});
