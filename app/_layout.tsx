import { Slot } from 'expo-router';
import { View } from 'react-native';
import { QueryProvider } from '@/providers/QueryProvider';
import { Colors } from '@/constants/Colors';

export default function RootLayout() {
  return (
    <QueryProvider>
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <Slot />
      </View>
    </QueryProvider>
  );
}
