import { useEffect } from 'react';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuth, useHydration } from '@/hooks/useAuth';

SplashScreen.preventAutoHideAsync();

export default function AppLoader() {
  const { isHydrated } = useHydration();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isHydrated) {
      SplashScreen.hideAsync();
      if (isAuthenticated) {
        router.replace('/(app)/home');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [isHydrated, isAuthenticated]);

  return null;
}
