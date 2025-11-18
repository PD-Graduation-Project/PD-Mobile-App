import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { 
  ArrowLeft, 
  User, 
  Shield, 
  Globe, 
  Bell, 
  Key, 
  LogOut, 
  Info,
  Moon
} from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { Container } from '@/components/ui/Container';
import { useTestsStore } from '@/store/testsStore';

export default function SettingsScreen() {
  const { resetAllTests, clearTestHistory } = useTestsStore();

  const handleBack = () => {
    router.back();
  };

  const handleLogout = () => {
    // TODO: Implement logout functionality when authentication is connected
    Alert.alert('Logout', 'Logout functionality will be implemented when connected to the server');
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to clear all test data and history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            // Clear all test data from store
            resetAllTests();
            clearTestHistory();
            Alert.alert('Data Cleared', 'All test data and history have been cleared.');
          }
        }
      ]
    );
  };

  const handleDataSync = () => {
    // TODO: Implement data sync when connected to the server
    Alert.alert('Data Sync', 'Data synchronization will be available when connected to the server');
  };

  const handleThemeChange = () => {
    // TODO: Implement theme switching functionality
    Alert.alert('Theme', 'Theme selection will be available in a future update');
  };

  const menuItems = [
    {
      id: 'profile',
      title: 'Profile',
      icon: User,
      action: () => Alert.alert('Profile', 'Profile management will be available when connected to the server')
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      action: () => Alert.alert('Notifications', 'Notification settings will be available in a future update')
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: Shield,
      action: () => Alert.alert('Privacy', 'Privacy settings will be available when connected to the server')
    },
    {
      id: 'data-sync',
      title: 'Sync Data',
      icon: Globe,
      action: handleDataSync
    },
    {
      id: 'theme',
      title: 'Dark Mode',
      icon: Moon,
      action: handleThemeChange
    },
    {
      id: 'about',
      title: 'About',
      icon: Info,
      action: () => Alert.alert('About', 'PD Detection App\nVersion 1.0\nFor early detection of Parkinson\'s Disease')
    },
    {
      id: 'clear-data',
      title: 'Clear All Data',
      icon: Key,
      action: handleClearData,
      danger: true
    },
    {
      id: 'logout',
      title: 'Log Out',
      icon: LogOut,
      action: handleLogout,
      danger: true
    }
  ];

  return (
    <Container>
      <TestHeader title="Settings" onBack={handleBack} />

      <ScrollView style={styles.content}>
        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                item.danger && styles.dangerItem
              ]}
              onPress={item.action}
            >
              <View style={styles.menuItemContent}>
                <View style={styles.menuIconContainer}>
                  <item.icon 
                    size={24} 
                    color={item.danger ? '#EF4444' : '#3B82F6'} 
                  />
                </View>
                <Text style={[
                  styles.menuItemText,
                  item.danger && styles.dangerText
                ]}>
                  {item.title}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  menuContainer: {
    gap: 8,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  dangerItem: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 16,
    color: '#1E3A8A',
    flex: 1,
  },
  dangerText: {
    color: '#B91C1C',
  },
});