import { useEffect, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Upload } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';

export default function SpeechUploading() {
  const { recordingUri: rawRecordingUri } = useLocalSearchParams<{
    recordingUri?: string | string[];
  }>();
  const recordingUri = Array.isArray(rawRecordingUri) ? rawRecordingUri[0] : rawRecordingUri;
  const [progress, setProgress] = useState(0);
  const progressAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (recordingUri) {
      console.log('Speech recording URI ready for upload:', recordingUri);
    }
  }, [recordingUri]);

  useEffect(() => {
    // Simulate upload progress
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setProgress(currentProgress);

      Animated.timing(progressAnim, {
        toValue: currentProgress,
        duration: 200,
        useNativeDriver: false,
      }).start();

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          router.replace('/tests/speech-test/complete');
        }, 500);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [progressAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.uploadIconContainer}>
        <Upload size={40} color={Colors.primary[500]} />
      </View>
      <Text style={styles.title}>Analyzing Voice...</Text>
      <Text style={styles.description}>Please wait while we process your voice recording</Text>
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
        <Text style={styles.progressText}>{progress}%</Text>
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
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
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
    backgroundColor: Colors.primary[500],
  },
  progressText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
