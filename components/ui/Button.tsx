// ui/Button.tsx
import { TouchableOpacity, StyleSheet, ViewStyle, TextStyle, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'success';

interface ButtonProps {
  children: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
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
  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { height: 40, paddingHorizontal: 20 };
      case 'lg':
        return { height: 56, paddingHorizontal: 32 };
      default:
        return { height: 48, paddingHorizontal: 24 };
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
      default:
        return styles.primary;
    }
  };

  const getTextColor = (): TextStyle => {
    if (disabled) return styles.disabledText;

    switch (variant) {
      case 'outline':
        return styles.outlineText;
      default:
        return styles.primaryText;
    }
  };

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
      {icon && iconPosition === 'left' && (
        <Ionicons name={icon} size={20} color={getTextColor().color} style={styles.leftIcon} />
      )}

      <Text adjustsFontSizeToFit style={[styles.buttonText, getTextColor(), textStyle]}>
        {children}
      </Text>

      {icon && iconPosition === 'right' && (
        <Ionicons name={icon} size={20} color={getTextColor().color} style={styles.rightIcon} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primary: {
    backgroundColor: '#3B82F6',
  },
  secondary: {
    backgroundColor: '#64748B',
  },
  success: {
    backgroundColor: '#16A34A',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  disabled: {
    backgroundColor: '#CBD5E1',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryText: {
    color: 'white',
  },
  outlineText: {
    color: '#3B82F6',
  },
  disabledText: {
    color: '#64748B',
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
});
