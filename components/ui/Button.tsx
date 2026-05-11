import { ReactNode, useMemo } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TextStyle, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { BorderRadius, ComponentSize, Spacing } from '@/constants/Spacing';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'success' | 'danger' | 'ghost';

interface ButtonProps {
  children: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'right',
  size = 'md',
  style,
  textStyle,
}: ButtonProps) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const Icon = icon;

  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return {
          minHeight: ComponentSize.buttonSm,
          paddingHorizontal: Spacing.xl,
          paddingVertical: Spacing.sm,
        };
      case 'lg':
        return {
          minHeight: ComponentSize.buttonLg,
          paddingHorizontal: Spacing['3xl'],
          paddingVertical: Spacing.md,
        };
      default:
        return {
          minHeight: ComponentSize.buttonMd,
          paddingHorizontal: Spacing['2xl'],
          paddingVertical: Spacing.sm,
        };
    }
  };

  const getVariantStyles = (): ViewStyle => {
    if (disabled) return styles.disabled;

    switch (variant) {
      case 'primary':
        return styles.primary;
      case 'secondary':
        return styles.secondary;
      case 'outline':
        return styles.outline;
      case 'success':
        return styles.success;
      case 'danger':
        return styles.danger;
      case 'ghost':
        return styles.ghost;
      default:
        return styles.primary;
    }
  };

  const getTextColor = (): TextStyle => {
    if (disabled) return styles.disabledText;

    switch (variant) {
      case 'outline':
        return styles.outlineText;
      case 'ghost':
        return styles.ghostText;
      case 'danger':
        return styles.primaryText;
      default:
        return styles.primaryText;
    }
  };

  const styles = useMemo(() => StyleSheet.create({
    button: {
      borderRadius: BorderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    },
    primary: {
      backgroundColor: Colors.primary[500],
    },
    secondary: {
      backgroundColor: Colors.neutral[500],
    },
    success: {
      backgroundColor: Colors.green[600],
    },
    danger: {
      backgroundColor: Colors.red[500],
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: Colors.primary[500],
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    disabled: {
      backgroundColor: Colors.neutral[300],
    },
    buttonText: {
      ...Typography.button,
      flexShrink: 1,
    },
    primaryText: {
      color: Colors.text.inverse,
    },
    outlineText: {
      color: Colors.primary[500],
    },
    ghostText: {
      color: Colors.primary[500],
    },
    disabledText: {
      color: Colors.neutral[500],
    },
    leftIcon: {
      marginRight: Spacing.sm,
    },
    rightIcon: {
      marginLeft: Spacing.sm,
    },
  }), [Colors, Typography]);

  const buttonStyle: ViewStyle = {
    ...styles.button,
    ...getSizeStyles(),
    ...getVariantStyles(),
    ...style,
  };

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}>
      {Icon && iconPosition === 'left' && (
        <View style={styles.leftIcon}>
          <Icon size={20} color={getTextColor().color} />
        </View>
      )}

      {typeof children === 'string' || typeof children === 'number' ? (
        <AppText style={[styles.buttonText, getTextColor(), textStyle]}>{children}</AppText>
      ) : (
        children
      )}

      {Icon && iconPosition === 'right' && (
        <View style={styles.rightIcon}>
          <Icon size={20} color={getTextColor().color} />
        </View>
      )}
    </TouchableOpacity>
  );
}
