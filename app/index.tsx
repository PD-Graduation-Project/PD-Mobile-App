import { View, Text } from 'react-native';
import { Link } from 'expo-router';
import { Entypo } from '@expo/vector-icons';
import Button from '@/components/ui/Button';

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-50 p-5">
      <Text className="mb-10 text-[28px] font-bold text-slate-800">PD Detection App</Text>

      <Link href="/home" asChild>
        <Button
          onPress={() => {
            console.log('pressed');
          }}>
          <Text className="mr-2 text-lg font-semibold text-white" adjustsFontSizeToFit>
            Get Started
          </Text>
          <Entypo name="chevron-right" size={24} color="white" />
        </Button>
      </Link>
    </View>
  );
}
