import { StyleSheet, TextStyle, View, ViewStyle } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import Badge, { BadgeVariant } from './Badge';
import CheckIcon from './CheckIcon';
import Button from './Button';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';
import { BorderRadius, ComponentSize, Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

export type TestStatus = 'not-started' | 'in-progress' | 'completed';

interface TestCardProps {
  icon: LucideIcon;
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
  const Icon = icon;
  const isCompleted = status === 'completed';

  const colorStyles = {
    purple: {
      icon: { backgroundColor: Colors.purple[100], color: Colors.purple[600] },
      button: { backgroundColor: Colors.purple[600] },
    },
    blue: {
      icon: { backgroundColor: Colors.primary[100], color: Colors.primary[600] },
      button: { backgroundColor: Colors.primary[600] },
    },
    orange: {
      icon: { backgroundColor: Colors.orange[100], color: Colors.orange[600] },
      button: { backgroundColor: Colors.orange[600] },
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

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {};

    if (isCompleted) {
      baseStyle.backgroundColor = 'transparent';
      baseStyle.borderWidth = 2;
      baseStyle.borderColor = currentColor.button.backgroundColor;
    } else {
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
          <Icon size={28} color={currentColor.icon.color} />
        </View>
        <View style={styles.testInfo}>
          <View style={styles.titleRow}>
            <AppText style={styles.testTitle}>{title}</AppText>
            <CheckIcon visible={isCompleted} />
          </View>
          <AppText style={styles.testDescription}>{description}</AppText>
          <Badge text={getBadgeText()} variant={getBadgeVariant()} />
        </View>
      </View>
      <Button
        variant={isCompleted ? 'outline' : 'primary'}
        onPress={onPress}
        disabled={isCompleted}
        style={getButtonStyle()}
        textStyle={getButtonTextStyle()}>
        {isCompleted ? 'Completed' : 'Start Test'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  testCard: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  testCardHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  iconContainer: {
    width: ComponentSize.avatarMd,
    height: ComponentSize.avatarMd,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  testInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  testTitle: {
    ...Typography.h4,
    flex: 1,
    marginRight: Spacing.sm,
  },
  testDescription: {
    ...Typography.bodySmall,
    color: Colors.neutral[600],
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
});
