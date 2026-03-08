import { Stack } from 'expo-router';
import { Colors } from '@/constants/Colors';

export default function AuthLayout() {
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
