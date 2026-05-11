import { useState, useMemo } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { router, type Href } from 'expo-router';
import { User, Shield, Bell, Key, LogOut, Info, Cpu, ClipboardList } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import { Container } from '@/components/ui/Container';
import AlertModal from '@/components/ui/AlertModal';
import { useTestsStore } from '@/store/testsStore';
import { useThemeColors } from '@/constants/Colors';

import { useAuth } from '@/hooks/useAuth';

export default function SettingsScreen() {
  const Colors = useThemeColors();
  const { resetAllTests, clearTestHistory } = useTestsStore();
  const { logout } = useAuth();

  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    actions: { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger' }[];
    onDismiss?: () => void;
  } | null>(null);

  const handleBack = () => {
    router.back();
  };

  const handleLogout = () => {
    setModalConfig({
      visible: true,
      title: 'Log Out',
      message: 'Are you sure you want to log out?',
      actions: [
        {
          label: 'Cancel',
          onPress: () => setModalConfig(null),
          variant: 'outline',
        },
        {
          label: 'Log Out',
          onPress: async () => {
            setModalConfig(null);
            await logout();
            router.replace('/login');
          },
          variant: 'danger',
        },
      ],
    });
  };

  const handleClearData = () => {
    setModalConfig({
      visible: true,
      title: 'Clear All Data',
      message: 'Are you sure you want to clear all test data and history? This cannot be undone.',
      actions: [
        {
          label: 'Cancel',
          onPress: () => setModalConfig(null),
          variant: 'outline',
        },
        {
          label: 'Clear',
          onPress: () => {
            resetAllTests();
            clearTestHistory();
            setModalConfig({
              visible: true,
              title: 'Data Cleared',
              message: 'All test data and history have been cleared.',
              actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
            });
          },
          variant: 'danger',
        },
      ],
    });
  };

  const styles = useMemo(() => StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    menuContainer: {
      gap: 8,
    },
    menuItem: {
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: 12,
      paddingVertical: 16,
      paddingHorizontal: 16,
    },
    dangerItem: {
      borderColor: Colors.red[200],
      backgroundColor: Colors.red[50],
    },
    menuItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    menuIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: Colors.primary[50],
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
    },
    menuItemText: {
      fontSize: 16,
      color: Colors.text.primary,
      flex: 1,
    },
    dangerText: {
      color: Colors.text.danger,
    },
  }), [Colors]);

  const menuItems = [
    {
      id: 'profile',
      title: 'Profile',
      icon: User,
      action: () => router.push('/profile' as Href),
    },
    {
      id: 'devices',
      title: 'My Devices',
      icon: Cpu,
      action: () => router.push('/devices' as Href),
    },
    {
      id: 'questionnaire',
      title: 'Questionnaire',
      icon: ClipboardList,
      action: () => router.push('/onboarding' as Href),
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      action: () =>
        setModalConfig({
          visible: true,
          title: 'Notifications',
          message: 'Notification settings will be available in a future update.',
          actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
        }),
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: Shield,
      action: () =>
        setModalConfig({
          visible: true,
          title: 'Privacy',
          message: 'Privacy settings will be available when connected to the server.',
          actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
        }),
    },
    {
      id: 'about',
      title: 'About',
      icon: Info,
      action: () =>
        setModalConfig({
          visible: true,
          title: 'About',
          message: 'PD Detection App\nVersion 1.0\nFor early detection of Parkinson\'s Disease',
          actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
        }),
    },
    {
      id: 'clear-data',
      title: 'Clear All Data',
      icon: Key,
      action: handleClearData,
      danger: true,
    },
    {
      id: 'logout',
      title: 'Log Out',
      icon: LogOut,
      action: handleLogout,
      danger: true,
    },
  ];

  return (
    <Container>
      <AppHeader title="Settings" onBack={handleBack} />

      <ScrollView style={styles.content}>
        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuItem, item.danger && styles.dangerItem]}
              onPress={item.action}>
              <View style={styles.menuItemContent}>
                <View style={styles.menuIconContainer}>
                  <item.icon
                    size={24}
                    color={item.danger ? Colors.red[500] : Colors.primary[500]}
                  />
                </View>
                <AppText style={[styles.menuItemText, item.danger && styles.dangerText]}>
                  {item.title}
                </AppText>
              </View>
            </TouchableOpacity>
          ))}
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
    </Container>
  );
}
