import { useMemo } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { BorderRadius, Spacing } from '@/constants/Spacing';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'outline';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export default function Badge({ text, variant = 'default', style }: BadgeProps) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);

  const styles = useMemo(() => StyleSheet.create({
    badge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.md,
      alignSelf: 'flex-start',
    },
    badgeText: {
      ...Typography.caption,
      fontWeight: '600',
      flexShrink: 0,
    },
    defaultContainer: {
      backgroundColor: Colors.neutral[200],
    },
    defaultText: {
      color: Colors.neutral[700],
    },
    successContainer: {
      backgroundColor: Colors.green[100],
    },
    successText: {
      color: Colors.green[700],
    },
    warningContainer: {
      backgroundColor: Colors.yellow[100],
    },
    warningText: {
      color: Colors.yellow[600],
    },
    errorContainer: {
      backgroundColor: Colors.red[100],
    },
    errorText: {
      color: Colors.red[600],
    },
    outlineContainer: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: Colors.neutral[300],
    },
    outlineText: {
      color: Colors.text.secondary,
    },
  }), [Colors, Typography]);

  const variantStyles = {
    default: {
      container: styles.defaultContainer,
      text: styles.defaultText,
    },
    success: {
      container: styles.successContainer,
      text: styles.successText,
    },
    warning: {
      container: styles.warningContainer,
      text: styles.warningText,
    },
    error: {
      container: styles.errorContainer,
      text: styles.errorText,
    },
    outline: {
      container: styles.outlineContainer,
      text: styles.outlineText,
    },
  };

  const currentVariant = variantStyles[variant];

  return (
    <View style={[styles.badge, currentVariant.container, style]}>
      <AppText style={[styles.badgeText, currentVariant.text]}>{text}</AppText>
    </View>
  );
}
