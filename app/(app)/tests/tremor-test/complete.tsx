import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle2 } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import { useTestsStore } from '@/store/testsStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { Colors } from '@/constants/Colors';

export default function TremorComplete() {
  const completeTest = useTestsStore((state) => state.completeTest);

  useEffect(() => {
    // Ensure test is marked as completed when this screen loads
    // The test should already be completed at the testing step,
    // but we ensure the status is correct here
    completeTest('tremor-test', {});
  }, [completeTest]);

  const handleComplete = () => {
    // Navigate back to test selection
    router.push('/test-selection');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconContainer}>
        <CheckCircle2 size={56} color={Colors.surface} />
      </View>
      <AppText style={styles.title}>All Tests Complete!</AppText>
      <AppText style={styles.description}>
        Congratulations! You&apos;ve successfully completed all three diagnostic tests.
      </AppText>

      <View style={styles.testListContainer}>
        <View style={styles.testItem}>
          <CheckCircle2 size={20} color={Colors.surface} style={styles.testIcon} />
          <AppText style={styles.testText}>Spiral Drawing Test</AppText>
        </View>
        <View style={styles.testItem}>
          <CheckCircle2 size={20} color={Colors.surface} style={styles.testIcon} />
          <AppText style={styles.testText}>Voice Analysis Test</AppText>
        </View>
        <View style={styles.testItem}>
          <CheckCircle2 size={20} color={Colors.surface} style={styles.testIcon} />
          <AppText style={styles.testText}>Tremor Measurement Test</AppText>
        </View>
      </View>

      <View style={styles.footer}>
        <Button onPress={handleComplete} style={styles.resultButton}>
          <AppText style={styles.resultButtonText}>View Results</AppText>
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: Colors.green[600],
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
    color: Colors.surface,
    marginBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  description: {
    fontSize: 16,
    color: Colors.green[100],
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 16,
    width: '100%',
  },
  testListContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    marginBottom: 32,
  },
  testItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  testIcon: {
    flexShrink: 0,
  },
  testText: {
    color: Colors.surface,
    fontSize: 16,
    flex: 1,
  },
  footer: {
    width: '100%',
    marginTop: 16,
  },
  resultButton: {
    backgroundColor: Colors.surface,
  },
  resultButtonText: {
    color: Colors.green[800],
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 0,
  },
});
