import { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuth, useHydration } from '@/hooks/useAuth';

export default function SplashScreen() {
  const { isHydrated } = useHydration();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isHydrated) {
      if (isAuthenticated) {
        router.replace('/(app)/home');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [isHydrated, isAuthenticated]);

  return <View style={{ flex: 1 }} />;
}
