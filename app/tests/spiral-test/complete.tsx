import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import Button from '@/components/ui/Button';
import { useSpiralTestStore } from '@/store/spiralTestStore';
import { useTestsStore } from '@/store/testsStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { Colors } from '@/constants/Colors';

export default function SpiralComplete() {
  const capturedImage = useSpiralTestStore((state) => state.capturedImage);
  const completeTest = useTestsStore((state) => state.completeTest);
  const reset = useSpiralTestStore((state) => state.reset);

  useEffect(() => {
    // Mark test as completed when this screen loads
    completeTest('spiral-test', {
      imageUri: capturedImage || undefined,
      score: 85, // Replace with actual score from analysis
    });
  }, [capturedImage, completeTest]);

  const handleComplete = () => {
    // Reset spiral test state
    reset();
    // Navigate back to test selection
    router.push('/test-selection');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconContainer}>
        <CheckCircle size={56} color={Colors.green[500]} />
      </View>
      <Text adjustsFontSizeToFit style={styles.title}>
        Test Completed!
      </Text>
      <Text style={styles.description}>
        Your spiral drawing has been successfully analyzed and saved.
      </Text>
      <View style={styles.footer}>
        <Button variant="primary" onPress={handleComplete}>
          Back to Tests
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
    backgroundColor: Colors.surface,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.green[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  footer: {
    width: '100%',
    marginTop: 32,
  },
});
