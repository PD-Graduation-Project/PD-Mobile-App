import { StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Badge, { BadgeVariant } from './Badge';
import CheckIcon from './CheckIcon';
import Button from './Button';

export type TestStatus = 'not-started' | 'in-progress' | 'completed';

interface TestCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  status: TestStatus;
  color: 'purple' | 'blue' | 'orange';
  onPress: () => void;
}

export default function TestCard({
  icon,
  title,
  description,
  status,
  color,
  onPress,
}: TestCardProps) {
  const isCompleted = status === 'completed';

  const colorStyles = {
    purple: {
      icon: { backgroundColor: '#F3E8FF', color: '#9333EA' },
      button: { backgroundColor: '#9333EA' },
    },
    blue: {
      icon: { backgroundColor: '#DBEAFE', color: '#2563EB' },
      button: { backgroundColor: '#2563EB' },
    },
    orange: {
      icon: { backgroundColor: '#FFEDD5', color: '#EA580C' },
      button: { backgroundColor: '#EA580C' },
    },
  };

  const getBadgeVariant = (): BadgeVariant => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'warning';
      default:
        return 'outline';
    }
  };

  const getBadgeText = () => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  const currentColor = colorStyles[color];

  // Create a single style object for the button
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {};

    if (isCompleted) {
      // For completed tests, use outline variant with custom border color
      baseStyle.backgroundColor = 'transparent';
      baseStyle.borderWidth = 2;
      baseStyle.borderColor = currentColor.button.backgroundColor;
    } else {
      // For incomplete tests, use solid background
      baseStyle.backgroundColor = currentColor.button.backgroundColor;
    }

    return baseStyle;
  };

  const getButtonTextStyle = (): TextStyle | undefined => {
    if (isCompleted) {
      return { color: currentColor.button.backgroundColor };
    }
    return undefined;
  };

  return (
    <View style={styles.testCard}>
      <View style={styles.testCardHeader}>
        <View
          style={[styles.iconContainer, { backgroundColor: currentColor.icon.backgroundColor }]}>
          <Ionicons name={icon} size={28} color={currentColor.icon.color} />
        </View>
        <View style={styles.testInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.testTitle}>{title}</Text>
            <CheckIcon visible={isCompleted} />
          </View>
          <Text style={styles.testDescription}>{description}</Text>
          <Badge text={getBadgeText()} variant={getBadgeVariant()} />
        </View>
      </View>
      <Button
        variant={isCompleted ? 'outline' : 'primary'}
        onPress={onPress}
        style={getButtonStyle()}
        textStyle={getButtonTextStyle()}>
        {isCompleted ? 'Retake Test' : 'Start Test'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  testCard: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  testCardHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  testInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  testTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
    flex: 1,
    marginRight: 8,
  },
  testDescription: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 12,
  },
});
