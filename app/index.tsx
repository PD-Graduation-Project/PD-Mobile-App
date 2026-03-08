import { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { router } from 'expo-router';
import { Activity } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';
import { useAuth, useHydration } from '@/hooks/useAuth';

export default function SplashScreen() {
  const scaleAnimation = useRef(new Animated.Value(0)).current;
  const opacityAnimation = useRef(new Animated.Value(0)).current;

  const { isHydrated } = useHydration();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Animate the logo in
    Animated.parallel([
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnimation, opacityAnimation]);

  useEffect(() => {
    if (isHydrated) {
      // Add a small delay to allow animation to complete
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          router.replace('/(app)/home');
        } else {
          router.replace('/(auth)/login');
        }
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isHydrated, isAuthenticated]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: scaleAnimation }],
            },
          ]}>
          <Activity size={80} color={Colors.primary[600]} />
        </Animated.View>

        <Animated.Text style={[styles.title, { opacity: opacityAnimation }]}>
          PD Detection
        </Animated.Text>

        <Animated.Text style={[styles.subtitle, { opacity: opacityAnimation }]}>
          Early Detection App
        </Animated.Text>
      </View>

      <View style={styles.footer}>
        <AppText style={styles.footerText}>© {new Date().getFullYear()} PD Detection App</AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: Colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 40,
  },
  footer: {
    paddingVertical: 20,
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: Colors.text.tertiary,
    textAlign: 'center',
  },
});
