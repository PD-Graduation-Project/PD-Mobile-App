import { useRouter } from 'expo-router';
import TestSelectionScreen from '@/components/screens/TestSelectionScreen';

export default function TestSelection() {
  const router = useRouter();

  return (
    <TestSelectionScreen
      onBack={() => router.back()}
      onStartTest={(testId) => {
        console.log('Starting test:', testId);
        router.push(`/tests/spiral-test`);
      }}
      onViewResults={() => {
        console.log('View results');
        router.push('/results');
      }}
    />
  );
}
