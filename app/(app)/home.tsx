import { useRouter } from 'expo-router';
import { useTestsStore } from '@/store/testsStore';
import HomeScreen from '@/components/screens/HomeScreen';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const router = useRouter();
  const completedCount = useTestsStore((state) => state.getCompletedCount());
  const totalCount = useTestsStore((state) => state.getTotalCount());
  const testHistory = useTestsStore((state) => state.getTestHistory());
  const { user } = useAuth();
  const displayName = user?.email?.split('@')[0] || 'User';

  // Get the most recent risk level from history, if available
  const latestRisk = testHistory.length > 0 ? testHistory[0].risk : null;

  return (
    <HomeScreen
      userName={displayName}
      completedTests={completedCount}
      totalTests={totalCount}
      latestRisk={latestRisk}
      onStartNewTest={() => router.push('/test-selection')}
      onViewHistory={() => router.push('/history')}
      onSettings={() => router.push('/settings')}
    />
  );
}
