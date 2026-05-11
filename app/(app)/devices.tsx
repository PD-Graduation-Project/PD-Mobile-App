import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing, BorderRadius, ComponentSize } from '@/constants/Spacing';
import { useDevices, usePairDevice, useUnpairDevice } from '@/hooks/useDevices';
import { ESP32Device, PairDeviceRequest } from '@/types/api';
import { Cpu, Trash2 } from 'lucide-react-native';

export default function DevicesScreen() {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const { data: devices = [], isLoading, isError, refetch } = useDevices();
  const pairDevice = usePairDevice();
  const unpairDevice = useUnpairDevice();

  const [deviceId, setDeviceId] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    actions: { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger' }[];
    onDismiss?: () => void;
  } | null>(null);

  const handlePair = async () => {
    const trimmedId = deviceId.trim();
    if (!trimmedId) {
      setModalConfig({
        visible: true,
        title: 'Error',
        message: 'Device ID is required',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
      return;
    }

    try {
      const data: PairDeviceRequest = {
        device_id: `ESP32-${trimmedId}`,
        name: deviceName.trim() || undefined,
      };

      await pairDevice.mutateAsync(data);
      setModalConfig({
        visible: true,
        title: 'Success',
        message: 'Device paired successfully',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
      setDeviceId('');
      setDeviceName('');
    } catch (err: any) {
      const status = err?.response?.status || err?.status;
      let errorMessage = 'Failed to pair device. Please try again.';

      if (status === 409) {
        errorMessage = 'This device is already paired with your account.';
      } else if (err?.message?.includes('Network request failed')) {
        errorMessage = 'Unable to connect. Please check your internet connection.';
      }

      setModalConfig({
        visible: true,
        title: 'Error',
        message: errorMessage,
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
    }
  };

  const confirmUnpair = (device: ESP32Device) => {
    setModalConfig({
      visible: true,
      title: 'Unpair Device',
      message: `Are you sure you want to unpair ${device.name || device.device_id}?`,
      actions: [
        {
          label: 'Cancel',
          onPress: () => setModalConfig(null),
          variant: 'outline',
        },
        {
          label: 'Unpair',
          onPress: async () => {
            setModalConfig(null);
            try {
              await unpairDevice.mutateAsync(device.device_id);
            } catch (err: any) {
              const errorMessage = err?.message?.includes('Network request failed')
                ? 'Unable to connect. Please check your internet connection.'
                : 'Failed to unpair device. Please try again.';

              setModalConfig({
                visible: true,
                title: 'Error',
                message: errorMessage,
                actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
              });
            }
          },
          variant: 'danger',
        },
      ],
    });
  };

  const renderDevice = (device: ESP32Device) => {
    const isConnected = device.is_connected;

    return (
      <View key={device.id} style={styles.deviceCard}>
        <View style={styles.deviceInfo}>
          <View style={styles.deviceHeader}>
            <Cpu size={20} color={Colors.primary[600]} style={styles.deviceIcon} />
            <AppText style={styles.deviceName}>{device.name || 'Unnamed Device'}</AppText>
          </View>

          <AppText style={styles.deviceIdText}>ID: {device.device_id}</AppText>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isConnected ? Colors.green[500] : Colors.neutral[400] },
              ]}
            />
            <AppText style={styles.statusText}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </AppText>
          </View>

          {device.last_seen_at && (
            <AppText style={styles.lastSeenText}>
              Last seen: {new Date(device.last_seen_at).toLocaleDateString()}
            </AppText>
          )}
        </View>

        <Button
          variant="danger"
          size="sm"
          onPress={() => confirmUnpair(device)}
          icon={Trash2}
          iconPosition="left"
          loading={unpairDevice.isPending && unpairDevice.variables === device.device_id}
          style={styles.unpairButton}
          textStyle={styles.unpairButtonText}>
          Unpair
        </Button>
      </View>
    );
  };

  const styles = useMemo(() => StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    container: {
      flex: 1,
    },
    content: {
      padding: Spacing['2xl'],
      paddingBottom: Spacing['4xl'],
    },
    section: {
      marginBottom: Spacing['3xl'],
    },
    sectionTitle: {
      ...Typography.h3,
      marginBottom: Spacing.lg,
      color: Colors.text.primary,
    },
    centerContainer: {
      padding: Spacing['2xl'],
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.surface,
      borderRadius: BorderRadius.xl,
    },
    errorText: {
      ...Typography.body,
      color: Colors.text.danger,
      marginBottom: Spacing.md,
    },
    emptyContainer: {
      padding: Spacing['3xl'],
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.surface,
      borderRadius: BorderRadius.xl,
      borderWidth: 1,
      borderColor: Colors.border,
      borderStyle: 'dashed',
    },
    emptyIcon: {
      marginBottom: Spacing.md,
    },
    emptyText: {
      ...Typography.body,
      color: Colors.text.tertiary,
    },
    deviceList: {
      gap: Spacing.md,
    },
    deviceCard: {
      backgroundColor: Colors.surface,
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    deviceInfo: {
      flex: 1,
      marginRight: Spacing.md,
    },
    deviceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.xs,
    },
    deviceIcon: {
      marginRight: Spacing.sm,
    },
    deviceName: {
      ...Typography.h4,
      color: Colors.text.primary,
    },
    deviceIdText: {
      ...Typography.caption,
      color: Colors.text.tertiary,
      marginBottom: Spacing.xs,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.xs,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: Spacing.sm,
    },
    statusText: {
      ...Typography.bodySmall,
      color: Colors.text.secondary,
    },
    lastSeenText: {
      ...Typography.caption,
      color: Colors.text.tertiary,
    },
    unpairButton: {
      minWidth: 100,
    },
    pairCard: {
      backgroundColor: Colors.surface,
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    label: {
      ...Typography.label,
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
    idInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: BorderRadius.md,
      minHeight: ComponentSize.buttonMd,
    },
    idPrefix: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      fontSize: Typography.body.fontSize,
      color: Colors.text.tertiary,
      backgroundColor: Colors.neutral[100],
      borderRightWidth: 1,
      borderRightColor: Colors.border,
      borderTopLeftRadius: BorderRadius.md,
      borderBottomLeftRadius: BorderRadius.md,
    },
    idInput: {
      flex: 1,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      fontSize: Typography.body.fontSize,
      color: Colors.text.primary,
    },
    pairButton: {
      marginTop: Spacing.sm,
      color: Colors.text.inverse,
    },
    pairButtonText: {
      color: Colors.text.inverse,
    },
    unpairButtonText: {
      color: Colors.text.inverse,
    },
  }), [Colors, Typography]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="My Devices" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Paired Devices</AppText>

          {isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={Colors.primary[500]} />
            </View>
          ) : isError ? (
            <View style={styles.centerContainer}>
              <AppText style={styles.errorText}>Failed to load devices</AppText>
              <Button onPress={() => refetch()} variant="outline" size="sm">
                <AppText>Retry</AppText>
              </Button>
            </View>
          ) : devices.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Cpu size={48} color={Colors.neutral[300]} style={styles.emptyIcon} />
              <AppText style={styles.emptyText}>No devices paired yet</AppText>
            </View>
          ) : (
            <View style={styles.deviceList}>{devices.map(renderDevice)}</View>
          )}
        </View>

        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Pair New Device</AppText>
          <View style={styles.pairCard}>
            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Device ID (numbers/letters after ESP32-) *</AppText>
              <View style={styles.idInputContainer}>
                <AppText style={styles.idPrefix}>ESP32-</AppText>
                <TextInput
                  style={styles.idInput}
                  value={deviceId}
                  onChangeText={setDeviceId}
                  placeholder="A1B2C3"
                  placeholderTextColor={Colors.neutral[400]}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Device Name (Optional)</AppText>
              <TextInput
                style={styles.input}
                value={deviceName}
                onChangeText={setDeviceName}
                placeholder="e.g. Living Room ESP"
                placeholderTextColor={Colors.neutral[400]}
              />
            </View>

            <Button onPress={handlePair} loading={pairDevice.isPending} style={styles.pairButton} textStyle={styles.pairButtonText}>
              Pair Device
            </Button>
          </View>
        </View>
      </ScrollView>

      {modalConfig && (
        <AlertModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          actions={modalConfig.actions}
          onDismiss={() => setModalConfig(null)}
        />
      )}
    </SafeAreaView>
  );
}
