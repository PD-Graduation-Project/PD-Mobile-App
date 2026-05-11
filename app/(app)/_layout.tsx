import { Stack } from 'expo-router';
import { useThemeColors } from '@/constants/Colors';

export default function AppLayout() {
  const Colors = useThemeColors();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        animationDuration: 250,
        contentStyle: { backgroundColor: Colors.background },
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        freezeOnBlur: false,
      }}
    />
  );
}
