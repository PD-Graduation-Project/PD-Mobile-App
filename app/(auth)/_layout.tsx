import { Stack } from 'expo-router';
import { useThemeColors } from '@/constants/Colors';

export default function AuthLayout() {
  const Colors = useThemeColors();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'ios_from_right',
        animationDuration: 200,
        contentStyle: { backgroundColor: Colors.background },
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        freezeOnBlur: false,
      }}
    />
  );
}
