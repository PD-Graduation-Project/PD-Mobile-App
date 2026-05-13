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
import { loginSchema, formatZodErrors } from '@/lib/validation';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login } = useAuth();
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
        loginButton: {
          marginTop: Spacing.sm,
          marginBottom: Spacing.xl,
        },
        loginButtonText: {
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
        signUpLink: {
          ...Typography.body,
          fontWeight: '600',
          color: Colors.primary[600],
          flexShrink: 0,
        },
      }),
    [Colors, Typography]
  );

  const handleLogin = async () => {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setErrors(formatZodErrors(result.error));
      return;
    }

    try {
      setLoading(true);
      setErrors({});
      await login(email, password);
      router.replace('/(app)/home');
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to sign in. Please try again.' });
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
            <AppText style={styles.title}>Hey There!</AppText>
            <AppText style={styles.subtitle}>Sign in to continue</AppText>
          </View>
          <View style={styles.form}>
            {errors.form && <AppText style={styles.errorText}>{errors.form}</AppText>}
            <FormField
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email)
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.email;
                    return next;
                  });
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
                if (errors.password)
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.password;
                    return next;
                  });
              }}
              error={errors.password}
              placeholder="Enter your password"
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
            <Button
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.loginButton}
              textStyle={styles.loginButtonText}>
              Sign In
            </Button>
            <View style={styles.footer}>
              <AppText style={styles.footerText}>Don&apos;t have an account? </AppText>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <AppText style={styles.signUpLink}>Sign Up</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
