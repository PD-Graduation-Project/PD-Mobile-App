import { useRouter } from 'expo-router';
import HomeScreen from '@/components/screens/HomeScreen';

export default function Home() {
  const router = useRouter();

  return (
    <HomeScreen
      userName="Ali"
      onStartNewTest={() => router.push('/test-selection')}
      onViewHistory={() => router.push('/history')}
      onSettings={() => router.push('/settings')}
    />
  );
}
