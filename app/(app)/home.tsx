import { useRouter } from 'expo-router';
import { useTestsStore } from '@/store/testsStore';
import HomeScreen from '@/components/screens/HomeScreen';
import { useTests } from '@/hooks/useTests';
import { useUser } from '@/hooks/useUser';

export default function Home() {
  const router = useRouter();
  const completedCount = useTestsStore((state) => state.getCompletedCount());
  const totalCount = useTestsStore((state) => state.getTotalCount());
  const { data: userData } = useUser();
  const { data: testsData } = useTests({ status: 'completed', per_page: 1 });
  const displayName = userData?.email?.split('@')[0] || 'User';

  const latestTest = testsData?.data.tests?.[0];
  const latestRisk =
    latestTest?.ml_score != null
      ? latestTest.ml_score >= 85
        ? 'Low'
        : latestTest.ml_score >= 70
          ? 'Medium'
          : 'High'
      : null;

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
