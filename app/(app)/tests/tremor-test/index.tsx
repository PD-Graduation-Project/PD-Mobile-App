import { useEffect, useState, useMemo } from 'react';
import { ScrollView, View, StyleSheet, TextInput, Modal } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity, Smartphone, Wifi, WifiOff, Bluetooth, X } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import FormField from '@/components/ui/FormField';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import { Container } from '@/components/ui/Container';
import { useTestsStore } from '@/store/testsStore';
import { useDevices, usePairDevice } from '@/hooks/useDevices';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing, BorderRadius, ComponentSize } from '@/constants/Spacing';
import { deviceIdSchema, formatZodErrors } from '@/lib/validation';

export default function TremorInstructions() {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const [showPairModal, setShowPairModal] = useState(false);
  const [pairDeviceId, setPairDeviceId] = useState('');
  const [pairDeviceName, setPairDeviceName] = useState('');
  const [pairErrors, setPairErrors] = useState<Record<string, string>>({});

  const startTest = useTestsStore((state) => state.startTest);
  const { data: devices, isLoading: devicesLoading } = useDevices(5000);
  const pairDevice = usePairDevice();
  const connectedDevice = devices?.find((d) => d.is_connected);
  const hasPairedDevice = devices && devices.length > 0;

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

  const [messageModal, setMessageModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const handlePair = async () => {
    const result = deviceIdSchema.safeParse({ deviceId: pairDeviceId.trim() });
    if (!result.success) {
      setPairErrors(formatZodErrors(result.error));
      return;
    }

    try {
      setPairErrors({});
      await pairDevice.mutateAsync({
        device_id: `ESP32-${pairDeviceId.trim()}`,
        name: pairDeviceName.trim() || undefined,
      });
      setShowPairModal(false);
      setPairDeviceId('');
      setPairDeviceName('');
      setMessageModal({
        visible: true,
        title: 'Success',
        message: 'Device paired successfully',
        type: 'success',
      });
    } catch (err: any) {
      const status = err?.response?.status || err?.status;
      let errorMessage = 'Failed to pair device. Please try again.';

      if (status === 409) {
        errorMessage = 'This device is already paired with your account.';
      } else if (err?.message?.includes('Network request failed')) {
        errorMessage = 'Unable to connect. Please check your internet connection.';
      }

      setMessageModal({
        visible: true,
        title: 'Error',
        message: errorMessage,
        type: 'error',
      });
    }
  };

  const handleGoToDevices = () => {
    router.push('/devices');
  };

  const handleBack = () => {
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('tremor-test');
    router.back();
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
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
        deviceActionCard: {
          marginBottom: 20,
        },
        buttonIconSmall: {
          marginRight: 6,
        },
        modalOverlay: {
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'flex-end',
        },
        modalContent: {
          backgroundColor: Colors.surface,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: Spacing['2xl'],
          paddingBottom: Spacing['4xl'],
        },
        modalHeader: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: Spacing.sm,
        },
        modalTitle: {
          fontSize: 20,
          fontWeight: '700',
          color: Colors.text.primary,
        },
        modalSubtitle: {
          fontSize: 14,
          color: Colors.text.secondary,
          marginBottom: Spacing.xl,
        },
        inputGroup: {
          marginBottom: Spacing.lg,
        },
        label: {
          fontSize: 14,
          fontWeight: '500',
          marginBottom: Spacing.sm,
          color: Colors.text.secondary,
        },
        input: {
          backgroundColor: Colors.background,
          borderWidth: 1,
          borderColor: Colors.border,
          borderRadius: BorderRadius.md,
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          minHeight: ComponentSize.buttonMd,
          fontSize: Typography.body.fontSize,
          color: Colors.text.primary,
        },
        pairButton: {
          marginTop: Spacing.sm,
        },
      }),
    [Colors, Typography]
  );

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
                  {hasPairedDevice
                    ? 'Device not connected. Check power.'
                    : 'Pair a device to continue'}
                </AppText>
              </View>
            </>
          )}
        </View>

        {!connectedDevice && (
          <View style={styles.deviceActionCard}>
            {hasPairedDevice ? (
              <Button variant="outline" size="sm" onPress={handleGoToDevices}>
                Go to Devices Settings
              </Button>
            ) : (
              <Button variant="primary" size="sm" onPress={() => setShowPairModal(true)}>
                <Bluetooth size={16} color={Colors.surface} style={styles.buttonIconSmall} />
                Pair Device
              </Button>
            )}
          </View>
        )}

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
        <Button variant="primary" onPress={handleStart} disabled={!connectedDevice}>
          <Activity size={20} color={Colors.surface} style={styles.buttonIcon} />
          <AppText style={styles.buttonText}>Start Sensor Test</AppText>
        </Button>
      </View>

      <AlertModal
        visible={messageModal?.visible ?? false}
        title={messageModal?.title ?? ''}
        message={messageModal?.message ?? ''}
        actions={[
          {
            label: 'OK',
            onPress: () => setMessageModal(null),
            variant: messageModal?.type === 'error' ? 'primary' : 'primary',
          },
        ]}
        onDismiss={() => setMessageModal(null)}
      />

      <Modal visible={showPairModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle}>Pair Device</AppText>
              <Button variant="ghost" size="sm" onPress={() => setShowPairModal(false)}>
                <X size={20} color={Colors.text.secondary} />
              </Button>
            </View>

            <AppText style={styles.modalSubtitle}>
              Enter the ID from your ESP32 device label
            </AppText>

            <FormField
              label="Device ID (numbers/letters after ESP32-)"
              value={pairDeviceId}
              onChangeText={(text) => {
                setPairDeviceId(text);
                if (pairErrors.deviceId)
                  setPairErrors((prev) => {
                    const next = { ...prev };
                    delete next.deviceId;
                    return next;
                  });
              }}
              error={pairErrors.deviceId}
              placeholder="A1B2C3"
              prefix="ESP32-"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Device Name (Optional)</AppText>
              <TextInput
                style={styles.input}
                value={pairDeviceName}
                onChangeText={setPairDeviceName}
                placeholder="e.g. Living Room ESP"
                placeholderTextColor={Colors.neutral[400]}
              />
            </View>

            <Button onPress={handlePair} loading={pairDevice.isPending} style={styles.pairButton}>
              <AppText>Pair Device</AppText>
            </Button>
          </View>
        </View>
      </Modal>
    </Container>
  );
}
