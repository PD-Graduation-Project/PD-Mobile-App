import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { Spacing, BorderRadius, ComponentSize } from '@/constants/Spacing';
import { useDevices, usePairDevice, useUnpairDevice } from '@/hooks/useDevices';
import { ESP32Device, PairDeviceRequest } from '@/types/api';
import { Cpu, Trash2 } from 'lucide-react-native';

export default function DevicesScreen() {
  const { data: devices = [], isLoading, isError, refetch } = useDevices();
  const pairDevice = usePairDevice();
  const unpairDevice = useUnpairDevice();

  const [deviceId, setDeviceId] = useState('');
  const [deviceName, setDeviceName] = useState('');

  const handlePair = async () => {
    if (!deviceId.trim()) {
      Alert.alert('Error', 'Device ID is required');
      return;
    }

    try {
      const data: PairDeviceRequest = {
        device_id: deviceId.trim(),
        name: deviceName.trim() || undefined,
      };

      await pairDevice.mutateAsync(data);
      Alert.alert('Success', 'Device paired successfully');
      setDeviceId('');
      setDeviceName('');
    } catch {
      Alert.alert('Error', 'Failed to pair device');
    }
  };

  const confirmUnpair = (device: ESP32Device) => {
    Alert.alert(
      'Unpair Device',
      `Are you sure you want to unpair ${device.name || device.device_id}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unpair',
          style: 'destructive',
          onPress: async () => {
            try {
              await unpairDevice.mutateAsync(device.device_id);
            } catch {
              Alert.alert('Error', 'Failed to unpair device');
            }
          },
        },
      ]
    );
  };

  const renderDevice = (device: ESP32Device) => {
    const isConnected = device.is_connected;

    return (
      <View key={device.id} style={styles.deviceCard}>
        <View style={styles.deviceInfo}>
          <View style={styles.deviceHeader}>
            <Cpu size={20} color={Colors.primary[600]} style={styles.deviceIcon} />
            <Text style={styles.deviceName}>{device.name || 'Unnamed Device'}</Text>
          </View>

          <Text style={styles.deviceIdText}>ID: {device.device_id}</Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isConnected ? Colors.green[500] : Colors.neutral[400] },
              ]}
            />
            <Text style={styles.statusText}>{isConnected ? 'Connected' : 'Disconnected'}</Text>
          </View>

          {device.last_seen_at && (
            <Text style={styles.lastSeenText}>
              Last seen: {new Date(device.last_seen_at).toLocaleDateString()}
            </Text>
          )}
        </View>

        <Button
          variant="danger"
          size="sm"
          onPress={() => confirmUnpair(device)}
          icon={Trash2}
          iconPosition="left"
          loading={unpairDevice.isPending && unpairDevice.variables === device.device_id}
          style={styles.unpairButton}>
          Unpair
        </Button>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="My Devices" />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paired Devices</Text>

          {isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={Colors.primary[500]} />
            </View>
          ) : isError ? (
            <View style={styles.centerContainer}>
              <Text style={styles.errorText}>Failed to load devices</Text>
              <Button onPress={() => refetch()} variant="outline" size="sm">
                Retry
              </Button>
            </View>
          ) : devices.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Cpu size={48} color={Colors.neutral[300]} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>No devices paired yet</Text>
            </View>
          ) : (
            <View style={styles.deviceList}>{devices.map(renderDevice)}</View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pair New Device</Text>
          <View style={styles.pairCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Device ID *</Text>
              <TextInput
                style={styles.input}
                value={deviceId}
                onChangeText={setDeviceId}
                placeholder="Enter ESP32 device ID"
                placeholderTextColor={Colors.neutral[400]}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Device Name (Optional)</Text>
              <TextInput
                style={styles.input}
                value={deviceName}
                onChangeText={setDeviceName}
                placeholder="e.g. Living Room ESP"
                placeholderTextColor={Colors.neutral[400]}
              />
            </View>

            <Button onPress={handlePair} loading={pairDevice.isPending} style={styles.pairButton}>
              Pair Device
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
    shadowColor: Colors.neutral[900],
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
    shadowColor: Colors.neutral[900],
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
    height: ComponentSize.buttonMd,
    ...Typography.body,
    color: Colors.text.primary,
  },
  pairButton: {
    marginTop: Spacing.sm,
  },
});
