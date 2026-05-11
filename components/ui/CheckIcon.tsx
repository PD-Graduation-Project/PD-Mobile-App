import { View } from 'react-native';
import { CheckCircle } from 'lucide-react-native';
import { useThemeColors } from '@/constants/Colors';

interface CheckIconProps {
  visible?: boolean;
  size?: number;
  color?: string;
}

export default function CheckIcon({
  visible = true,
  size = 20,
  color,
}: CheckIconProps) {
  const Colors = useThemeColors();
  const resolvedColor = color ?? Colors.green[600];

  if (!visible) return null;

  return (
    <View>
      <CheckCircle size={size} color={resolvedColor} />
    </View>
  );
}
