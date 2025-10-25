// ui/Badge.tsx
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'outline';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export default function Badge({ text, variant = 'default', style }: BadgeProps) {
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
      <Text style={[styles.badgeText, currentVariant.text]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  defaultContainer: {
    backgroundColor: '#E5E7EB',
  },
  defaultText: {
    color: '#374151',
  },
  successContainer: {
    backgroundColor: '#DCFCE7',
  },
  successText: {
    color: '#15803D',
  },
  warningContainer: {
    backgroundColor: '#FEF3C7',
  },
  warningText: {
    color: '#D97706',
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
  },
  errorText: {
    color: '#DC2626',
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  outlineText: {
    color: '#6B7280',
  },
});
