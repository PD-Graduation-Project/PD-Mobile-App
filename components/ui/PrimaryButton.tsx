import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { ReactNode } from 'react';

interface PrimaryButtonProps {
  onPress: () => void;
  children: ReactNode;
  style?: ViewStyle;
  disabled?: boolean;
}

export function PrimaryButton({ onPress, children, style, disabled = false }: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled && styles.buttonDisabled, style]}>
      <Text style={styles.buttonText}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    backgroundColor: '#9333EA',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
