import { Redirect } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuth, useHydration } from '@/hooks/useAuth';

SplashScreen.preventAutoHideAsync();

export default function AppLoader() {
  const { isHydrated } = useHydration();
  const { isAuthenticated } = useAuth();

  if (isHydrated) {
    SplashScreen.hideAsync();
  }

  if (!isHydrated) return null;

  if (isAuthenticated) {
    return <Redirect href="/(app)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}
