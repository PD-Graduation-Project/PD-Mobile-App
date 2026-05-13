import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import FormField from '@/components/ui/FormField';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing } from '@/constants/Spacing';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, formatZodErrors } from '@/lib/validation';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { register } = useAuth();
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: Colors.background,
        },
        keyboardAvoidingView: {
          flex: 1,
        },
        content: {
          flex: 1,
          padding: Spacing.xl,
          justifyContent: 'center',
          paddingHorizontal: Spacing.xl,
        },
        header: {
          alignItems: 'center',
          marginBottom: Spacing['xl'],
        },
        logoImage: {
          width: 200,
          height: 78,
          marginBottom: Spacing['6xl'],
        },
        title: {
          ...Typography.h2,
          fontWeight: '700',
          color: Colors.text.primary,
          marginBottom: Spacing.xs,
          textAlign: 'center',
          width: '100%',
        },
        subtitle: {
          ...Typography.body,
          color: Colors.text.secondary,
          textAlign: 'center',
          width: '100%',
        },
        form: {
          width: '100%',
        },
        errorText: {
          ...Typography.caption,
          color: Colors.red[500],
          marginBottom: Spacing.md,
          textAlign: 'center',
        },
        registerButton: {
          marginTop: Spacing.sm,
          marginBottom: Spacing.xl,
        },
        registerButtonText: {
          color: Colors.text.inverse,
        },
        footer: {
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        },
        footerText: {
          ...Typography.body,
          color: Colors.text.secondary,
          flexShrink: 0,
        },
        signInLink: {
          ...Typography.body,
          fontWeight: '600',
          color: Colors.primary[600],
          flexShrink: 0,
        },
      }),
    [Colors, Typography]
  );

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleRegister = async () => {
    const result = registerSchema.safeParse({ email, password, confirmPassword });
    if (!result.success) {
      setErrors(formatZodErrors(result.error));
      return;
    }

    try {
      setLoading(true);
      setErrors({});
      await register(email, password);
      router.replace('/onboarding');
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to create account. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Image
              source={require('../../assets/logo-inapp.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <AppText style={styles.title}>Create Account</AppText>
            <AppText style={styles.subtitle}>Start your health journey</AppText>
          </View>

          <View style={styles.form}>
            {errors.form && <AppText style={styles.errorText}>{errors.form}</AppText>}

            <FormField
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError('email');
              }}
              error={errors.email}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError('password');
              }}
              error={errors.password}
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              rightElement={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={{ padding: Spacing.md }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  {showPassword ? (
                    <EyeOff size={20} color={Colors.text.tertiary} />
                  ) : (
                    <Eye size={20} color={Colors.text.tertiary} />
                  )}
                </TouchableOpacity>
              }
            />

            <FormField
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearError('confirmPassword');
              }}
              error={errors.confirmPassword}
              placeholder="Confirm your password"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              rightElement={
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ padding: Spacing.md }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={Colors.text.tertiary} />
                  ) : (
                    <Eye size={20} color={Colors.text.tertiary} />
                  )}
                </TouchableOpacity>
              }
            />

            <Button
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              style={styles.registerButton}
              textStyle={styles.registerButtonText}>
              Create Account
            </Button>

            <View style={styles.footer}>
              <AppText style={styles.footerText}>Already have an account? </AppText>
              <TouchableOpacity onPress={() => router.push('/login')}>
                <AppText style={styles.signInLink}>Sign In</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
