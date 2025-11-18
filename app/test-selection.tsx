import { useRouter } from 'expo-router';
import TestSelectionScreen from '@/components/screens/TestSelectionScreen';
import { useTestsStore } from '@/store/testsStore';

export default function TestSelection() {
  const router = useRouter();
  const tests = useTestsStore((state) => state.tests);

  const handleStartTest = (testId: string) => {
    // Map test IDs to routes
    const testRoutes: Record<string, string> = {
      'spiral-test': '/tests/spiral-test',
      'speech-test': '/tests/speech-test',  // Fixed: was '/tests/speech'
      'tremor-test': '/tests/tremor-test',  // Fixed: was '/tests/tremor'
    };

    const route = testRoutes[testId];
    if (route) {
      router.push(route as any);
    }
  };

  return (
    <TestSelectionScreen
      onBack={() => router.back()}
      onStartTest={handleStartTest}
      onViewResults={() => router.push('./results')}
    />
  );
}
