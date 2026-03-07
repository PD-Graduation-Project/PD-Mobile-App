import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { router } from 'expo-router';
import { Mic, Pause, ArrowLeft } from 'lucide-react-native';
import Button from '@/components/ui/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTestsStore } from '@/store/testsStore';
import { Colors } from '@/constants/Colors';

export default function SpeechRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioWaveform, setAudioWaveform] = useState<number[]>([]);
  const animation = useRef(new Animated.Value(0)).current;
  const completeTest = useTestsStore((state) => state.completeTest);
  const hasCompleted = useRef(false); // Track if test has already been completed

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 30) {
            setIsRecording(false);
            if (!hasCompleted.current) {
              completeTest('speech-test', {
                score: 82,
              });
              hasCompleted.current = true;
              router.push('/tests/speech-test/complete');
            }
            return 30;
          }
          return prev + 1;
        });
        setAudioWaveform((prev) => [...prev.slice(-20), Math.random() * 100]);
      }, 1000);

      // Animate the microphone pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(animation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    return () => {
      if (interval) clearInterval(interval);
      Animated.loop;
    };
  }, [isRecording, animation, completeTest]);

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    setAudioWaveform([]);
    hasCompleted.current = false; // Reset completion flag
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    if (!hasCompleted.current) {
      completeTest('speech-test', {
        score: 82,
      });
      hasCompleted.current = true;
      router.push('/tests/speech-test/complete');
    }
  };

  const handleBack = () => {
    setIsRecording(false);
    hasCompleted.current = false; // Reset completion flag
    router.back();
  };

  const interpolatedOpacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Microphone Icon */}
        <Animated.View style={[styles.microphoneContainer, { opacity: interpolatedOpacity }]}>
          <Mic size={64} color={Colors.surface} />
        </Animated.View>

        {/* Timer */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>
            {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:
            {String(recordingTime % 60).padStart(2, '0')}
          </Text>
          <Text style={styles.timerLabel}>of 0:30</Text>
        </View>

        {/* Waveform Visualization */}
        <View style={styles.waveformContainer}>
          {Array.from({ length: 30 }).map((_, i) => {
            const height = audioWaveform[i] || Math.random() * 40 + 10;
            return (
              <View
                key={i}
                style={[styles.waveformBar, { height: `${isRecording ? height : 20}%` }]}
              />
            );
          })}
        </View>

        {/* Recording Indicator */}
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Recording...</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        {!isRecording ? (
          <Button onPress={handleStartRecording} style={styles.startButton}>
            <Mic size={20} color={Colors.text.primary} style={styles.buttonIcon} />
            <Text style={styles.startButtonText}>Start Recording</Text>
          </Button>
        ) : (
          <Button variant="danger" onPress={handleStopRecording} style={styles.stopButton}>
            <Pause size={20} color={Colors.surface} style={styles.buttonIcon} />
            <Text style={styles.stopButtonText}>Stop Recording</Text>
          </Button>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary[500],
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  backButton: {
    width: 40,
    height: 40,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  microphoneContainer: {
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '300',
    color: Colors.surface,
    marginBottom: 4,
  },
  timerLabel: {
    fontSize: 16,
    color: Colors.primary[200],
  },
  waveformContainer: {
    width: '100%',
    maxWidth: 300,
    height: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 32,
  },
  waveformBar: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 2,
    minHeight: 8,
    maxHeight: '100%',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 12,
    height: 12,
    backgroundColor: Colors.red[500],
    borderRadius: 6,
  },
  recordingText: {
    fontSize: 16,
    color: Colors.surface,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  startButtonText: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.red[500],
  },
  stopButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginRight: 8,
  },
});
