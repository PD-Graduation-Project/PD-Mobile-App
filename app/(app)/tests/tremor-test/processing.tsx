import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Activity } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';

export default function TremorProcessing() {
  useEffect(() => {
    // Simulate processing time
    const timer = setTimeout(() => {
      router.replace('/tests/tremor-test/complete');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.processIconContainer}>
        <Activity size={40} color={Colors.orange[500]} style={styles.spinningIcon} />
      </View>
      <AppText style={styles.title}>Analyzing Data...</AppText>
      <AppText style={styles.description}>Processing tremor measurements</AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: Colors.surface,
  },
  processIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.orange[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  spinningIcon: {
    // Note: The spinning animation would need to be implemented with Animated API
    // For now, we'll just show the icon statically
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    width: '100%',
  },
});
