import { useEffect, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';

export default function TremorConnecting() {
  const { subtestConfig: rawConfig } = useLocalSearchParams<{
    subtestConfig?: string | string[];
  }>();
  const subtestConfig = Array.isArray(rawConfig) ? rawConfig[0] : rawConfig;

  const [progress, setProgress] = useState(0);
  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 20;
      setProgress(currentProgress);

      Animated.timing(progressAnim, {
        toValue: currentProgress,
        duration: 300,
        useNativeDriver: false,
      }).start();

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          router.replace({
            pathname: '/tests/tremor-test/testing',
            params: { subtestConfig: subtestConfig ?? '{}' },
          });
        }, 500);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [progressAnim, subtestConfig]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.connectIconContainer}>
        <Activity size={40} color={Colors.orange[500]} />
      </View>
      <AppText style={styles.title}>Initializing Sensors...</AppText>
      <AppText style={styles.description}>Connecting to motion sensors</AppText>
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <AppText style={styles.progressText}>{progress}%</AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: Colors.surface,
  },
  connectIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.orange[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
    width: '100%',
  },
  progressContainer: {
    width: '100%',
    maxWidth: 280,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.orange[500],
  },
  progressText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
