import { Slot } from 'expo-router';
import { View, Text, Platform } from 'react-native';
import { QueryProvider } from '@/providers/QueryProvider';
import { Colors } from '@/constants/Colors';

if (Platform.OS === 'android') {
  const p = ((Text as any).defaultProps = (Text as any).defaultProps || {});
  p.includeFontPadding = false;
  p.textAlignVertical = 'center';
}

export default function RootLayout() {
  return (
    <QueryProvider>
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <Slot />
      </View>
    </QueryProvider>
  );
}
