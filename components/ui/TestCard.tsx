import { useMemo } from 'react';
import { StyleSheet, TextStyle, View, ViewStyle, TouchableOpacity } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import Badge, { BadgeVariant } from './Badge';
import CheckIcon from './CheckIcon';
import Button from './Button';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { BorderRadius, ComponentSize, Spacing } from '@/constants/Spacing';

export type TestStatus = 'not-started' | 'in-progress' | 'completed';

type BackendTestStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

interface TestCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  status: TestStatus;
  backendStatus?: BackendTestStatus;
  color: 'purple' | 'blue' | 'orange';
  onPress: () => void;
  onRetry?: () => void;
}

export default function TestCard({
  icon,
  title,
  description,
  status,
  backendStatus,
  color,
  onPress,
  onRetry,
}: TestCardProps) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const Icon = icon;
  const isCompleted = status === 'completed';
  const isFailed = backendStatus === 'failed';
  const showRetry = onRetry && (isFailed || isCompleted);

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
    if (isFailed) return 'error';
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
    if (isFailed) return 'Failed';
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

    if (isFailed) {
      baseStyle.backgroundColor = Colors.red[500];
    } else if (isCompleted) {
      baseStyle.backgroundColor = 'transparent';
      baseStyle.borderWidth = 2;
      baseStyle.borderColor = currentColor.button.backgroundColor;
    } else {
      baseStyle.backgroundColor = currentColor.button.backgroundColor;
    }

    return baseStyle;
  };

  const getButtonTextStyle = (): TextStyle | undefined => {
    if (isFailed) {
      return { color: Colors.surface };
    }
    if (isCompleted) {
      return { color: currentColor.button.backgroundColor };
    }
    return undefined;
  };

  const getButtonText = () => {
    if (isFailed) return 'Retry';
    if (isCompleted) return 'Completed';
    return 'Start Test';
  };

  const handleButtonPress = () => {
    if (isFailed && onRetry) {
      onRetry();
    } else if (!isCompleted) {
      onPress();
    }
  };

  const styles = useMemo(() => StyleSheet.create({
    testCard: {
      backgroundColor: Colors.surface,
      borderWidth: 2,
      borderColor: Colors.border,
      borderRadius: BorderRadius.lg,
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
      shadowColor: '#000000',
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
    buttonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    redoButton: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
    },
    redoText: {
      ...Typography.bodySmall,
      color: Colors.neutral[500],
      fontWeight: '600',
    },
  }), [Colors, Typography]);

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
            <CheckIcon visible={isCompleted && !isFailed} />
          </View>
          <AppText style={styles.testDescription}>{description}</AppText>
          <Badge text={getBadgeText()} variant={getBadgeVariant()} />
        </View>
      </View>
      <View style={showRetry && isCompleted && !isFailed ? styles.buttonRow : undefined}>
        <Button
          variant={isFailed ? 'danger' : isCompleted ? 'outline' : 'primary'}
          onPress={handleButtonPress}
          disabled={isCompleted && !isFailed}
          style={{
            ...getButtonStyle(),
            ...(showRetry && isCompleted && !isFailed ? { flex: 1 } : {}),
          }}
          textStyle={getButtonTextStyle()}>
          {getButtonText()}
        </Button>
        {showRetry && isCompleted && !isFailed && (
          <TouchableOpacity style={styles.redoButton} onPress={onRetry}>
            <AppText style={styles.redoText}>Redo</AppText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
