import { useMemo } from 'react';
import { Link, Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';

export default function NotFoundScreen() {
  const Colors = useThemeColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    link: {
      marginTop: 16,
      paddingTop: 16,
    },
    linkText: {
      fontSize: 16,
      color: Colors.primary[600],
    },
  }), [Colors]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <AppText style={styles.title}>{"This screen doesn't exist."}</AppText>
      <Link href="/" style={styles.link}>
        <AppText style={styles.linkText}>Go to home screen!</AppText>
      </Link>
    </View>
  );
}
