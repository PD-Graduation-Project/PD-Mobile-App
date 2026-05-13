import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  KeyboardTypeOptions,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing, BorderRadius, ComponentSize } from '@/constants/Spacing';

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  multiline?: boolean;
  editable?: boolean;
  rightElement?: React.ReactNode;
  prefix?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

export default function FormField({
  label,
  value,
  onChangeText,
  error,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  autoCorrect = false,
  multiline,
  editable,
  rightElement,
  prefix,
  containerStyle,
  inputStyle,
}: FormFieldProps) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const hasError = !!error;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          marginBottom: Spacing.lg,
        },
        label: {
          ...Typography.label,
          marginBottom: Spacing.sm,
          color: Colors.text.secondary,
        },
        simpleInput: {
          backgroundColor: Colors.background,
          borderWidth: 1,
          borderColor: hasError ? Colors.red[500] : Colors.border,
          borderRadius: BorderRadius.md,
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          minHeight: ComponentSize.buttonMd,
          ...Typography.body,
          color: Colors.text.primary,
        },
        compoundContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: Colors.background,
          borderWidth: 1,
          borderColor: hasError ? Colors.red[500] : Colors.border,
          borderRadius: BorderRadius.md,
          minHeight: ComponentSize.buttonMd,
        },
        compoundInput: {
          flex: 1,
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          ...Typography.body,
          color: Colors.text.primary,
        },
        prefix: {
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          ...Typography.body,
          color: Colors.text.tertiary,
          backgroundColor: Colors.neutral[100],
          borderRightWidth: 1,
          borderRightColor: Colors.border,
          borderTopLeftRadius: BorderRadius.md,
          borderBottomLeftRadius: BorderRadius.md,
        },
        errorText: {
          ...Typography.caption,
          color: Colors.red[500],
          marginTop: Spacing.xs,
        },
      }),
    [Colors, Typography, hasError]
  );

  const isCompound = !!prefix || !!rightElement;

  return (
    <View style={[styles.container, containerStyle]}>
      <AppText style={styles.label}>{label}</AppText>

      {isCompound ? (
        <View style={styles.compoundContainer}>
          {prefix && <AppText style={styles.prefix}>{prefix}</AppText>}
          <TextInput
            style={[styles.compoundInput, inputStyle]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={Colors.text.tertiary}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            multiline={multiline}
            editable={editable}
          />
          {rightElement}
        </View>
      ) : (
        <TextInput
          style={[styles.simpleInput, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.text.tertiary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          multiline={multiline}
          editable={editable}
        />
      )}

      {error && <AppText style={styles.errorText}>{error}</AppText>}
    </View>
  );
}
