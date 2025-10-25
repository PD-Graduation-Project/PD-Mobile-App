import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CheckIconProps {
  visible?: boolean;
  size?: number;
  color?: string;
}

export default function CheckIcon({
  visible = true,
  size = 20,
  color = '#16A34A',
}: CheckIconProps) {
  if (!visible) return null;

  return (
    <View>
      <Ionicons name="checkmark-circle" size={size} color={color} />
    </View>
  );
}
