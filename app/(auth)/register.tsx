import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing } from '@/constants/Spacing';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register } = useAuth();
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const styles = useMemo(() => StyleSheet.create({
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
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    label: {
      ...Typography.label,
      color: Colors.text.primary,
      marginBottom: Spacing.xs,
    },
    input: {
      backgroundColor: Colors.neutral[50],
      borderWidth: 1,
      borderColor: Colors.neutral[200],
      borderRadius: 12,
      padding: Spacing.md,
      ...Typography.body,
      color: Colors.text.primary,
    },
    passwordContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.neutral[50],
      borderWidth: 1,
      borderColor: Colors.neutral[200],
      borderRadius: 12,
    },
    passwordInput: {
      flex: 1,
      padding: Spacing.md,
      ...Typography.body,
      color: Colors.text.primary,
    },
    eyeIcon: {
      padding: Spacing.md,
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
  }), [Colors, Typography]);

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register(email, password);
      router.replace('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Please try again.');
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
            <Image source={require('../../assets/logo-inapp.png')} style={styles.logoImage} resizeMode="contain" />
            <AppText style={styles.title}>Create Account</AppText>
            <AppText style={styles.subtitle}>Start your health journey</AppText>
          </View>

          <View style={styles.form}>
            {error && <AppText style={styles.errorText}>{error}</AppText>}

            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Email</AppText>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={Colors.text.tertiary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Password</AppText>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a password"
                  placeholderTextColor={Colors.text.tertiary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  {showPassword ? (
                    <EyeOff size={20} color={Colors.text.tertiary} />
                  ) : (
                    <Eye size={20} color={Colors.text.tertiary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <AppText style={styles.label}>Confirm Password</AppText>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your password"
                  placeholderTextColor={Colors.text.tertiary}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={Colors.text.tertiary} />
                  ) : (
                    <Eye size={20} color={Colors.text.tertiary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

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
