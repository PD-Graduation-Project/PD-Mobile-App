import { Slot } from 'expo-router';
import { View, Text, Platform } from 'react-native';
import { QueryProvider } from '@/providers/QueryProvider';
import { ThemeProvider, useThemeColors } from '@/constants/Colors';
import { StatusBar } from 'expo-status-bar';

if (Platform.OS === 'android') {
  const p = ((Text as any).defaultProps = (Text as any).defaultProps || {});
  p.includeFontPadding = false;
  p.textAlignVertical = 'center';
}

function RootLayoutInner() {
  const Colors = useThemeColors();
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Slot />
    </View>
  );
}

export default function RootLayout() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        <RootLayoutInner />
      </ThemeProvider>
    </QueryProvider>
  );
}
