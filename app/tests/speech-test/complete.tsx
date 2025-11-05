import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useTestsStore } from '@/store/testsStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';

export default function SpeechComplete() {
  const completeTest = useTestsStore((state) => state.completeTest);

  useEffect(() => {
    // Ensure test is marked as completed when this screen loads
    // The test should already be completed at the recording step,
    // but we ensure the status is correct here
    completeTest('speech-test', {
      score: 82, // Replace with actual score from analysis
    });
  }, [completeTest]);

  const handleComplete = () => {
    // Navigate back to test selection
    router.push('/test-selection');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconContainer}>
        <CheckCircle size={56} color="#10B981" />
      </View>
      <Text adjustsFontSizeToFit style={styles.title}>
        Test Completed!
      </Text>
      <Text style={styles.description}>
        Your voice recording has been successfully analyzed and saved.
      </Text>
      <View style={styles.footer}>
        <PrimaryButton onPress={handleComplete}>Back to Tests</PrimaryButton>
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
    backgroundColor: '#FFFFFF',
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  footer: {
    width: '100%',
    marginTop: 32,
  },
});