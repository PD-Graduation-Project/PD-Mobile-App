import { View } from 'react-native';
import { CheckCircle } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';

interface CheckIconProps {
  visible?: boolean;
  size?: number;
  color?: string;
}

export default function CheckIcon({
  visible = true,
  size = 20,
  color = Colors.green[600],
}: CheckIconProps) {
  if (!visible) return null;

  return (
    <View>
      <CheckCircle size={size} color={color} />
    </View>
  );
}
