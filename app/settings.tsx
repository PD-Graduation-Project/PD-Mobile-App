import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Settings = () => {
  return (
    <SafeAreaView className="flex-1 items-center justify-center p-5">
      <Text className="text-[28px] font-bold text-slate-800">This is Settings</Text>
    </SafeAreaView>
  );
};

export default Settings;
