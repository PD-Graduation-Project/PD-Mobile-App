import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppText from '@/components/ui/AppText';
import AlertModal from '@/components/ui/AlertModal';
import {
  useAudioRecorder,
  useAudioRecorderState,
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  type RecordingOptions,
} from 'expo-audio';
import { Mic, Square, ArrowLeft } from 'lucide-react-native';
import Button from '@/components/ui/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTestsStore } from '@/store/testsStore';
import { useThemeColors } from '@/constants/Colors';

const NUM_BARS = 30;

function normalizeMetering(dB: number): number {
  const clamped = Math.max(-60, Math.min(0, dB));
  return (clamped + 60) / 60;
}

const RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

export default function SpeechRecording() {
  const Colors = useThemeColors();
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const [recordingTime, setRecordingTime] = useState(0);
  const [meteringLevels, setMeteringLevels] = useState<number[]>(() => new Array(NUM_BARS).fill(0));
  const animation = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const recordingTimeRef = useRef(0);
  const isStoppingRef = useRef(false);
  const completeTest = useTestsStore((state) => state.completeTest);
  const hasCompleted = useRef(false);
  const meteringRef = useRef<number[]>(new Array(NUM_BARS).fill(0));
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    actions: { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger' }[];
    onDismiss?: () => void;
  } | null>(null);

  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 100);

  const isRecording = recorderState.isRecording;

  useEffect(() => {
    if (!isRecording) return;

    const level = recorderState.metering != null ? normalizeMetering(recorderState.metering) : 0;

    meteringRef.current = [...meteringRef.current.slice(1), level];
    setMeteringLevels([...meteringRef.current]);
  }, [isRecording, recorderState.metering]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopPulseAnimation = useCallback(() => {
    pulseAnimationRef.current?.stop();
    pulseAnimationRef.current = null;
    animation.setValue(0);
  }, [animation]);

  const stopAndNavigateToPreview = useCallback(
    async (durationOverride?: number) => {
      if (isStoppingRef.current) return;
      isStoppingRef.current = true;

      clearTimer();
      stopPulseAnimation();

      const finalDuration = Math.min(durationOverride ?? recordingTimeRef.current, 30);
      const waveformSnapshot = [...meteringRef.current];

      try {
        await recorder.stop();
        const uri = recorder.uri;

        if (!uri) {
          throw new Error('Failed to retrieve recording URI');
        }

        if (!hasCompleted.current) {
          completeTest('speech-test', {});
          hasCompleted.current = true;
        }

        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });

        router.push({
          pathname: '/tests/speech-test/preview',
          params: {
            recordingUri: uri,
            duration: String(finalDuration),
            waveform: JSON.stringify(waveformSnapshot),
            ...(testSessionId ? { testSessionId } : {}),
          },
        });
      } catch {
        setModalConfig({
          visible: true,
          title: 'Recording Error',
          message: 'Failed to save your recording. Please try again.',
          actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
        });
      } finally {
        isStoppingRef.current = false;
      }
    },
    [clearTimer, completeTest, recorder, stopPulseAnimation, testSessionId]
  );

  const handleStartRecording = useCallback(async () => {
    try {
      const permissionStatus = await AudioModule.requestRecordingPermissionsAsync();
      if (!permissionStatus.granted) {
        setModalConfig({
          visible: true,
          title: 'Microphone Permission Needed',
          message: 'Microphone access is required to record your voice.',
          actions: [
            {
              label: 'OK',
              onPress: () => {
                setModalConfig(null);
                router.back();
              },
            },
          ],
        });
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      setRecordingTime(0);
      recordingTimeRef.current = 0;
      meteringRef.current = new Array(NUM_BARS).fill(0);
      setMeteringLevels(new Array(NUM_BARS).fill(0));
      hasCompleted.current = false;

      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setModalConfig({
        visible: true,
        title: 'Recording Error',
        message: 'Unable to start recording. Please try again.',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
    }
  }, [recorder]);

  const handleStopRecording = useCallback(() => {
    void stopAndNavigateToPreview();
  }, [stopAndNavigateToPreview]);

  const handleBack = useCallback(() => {
    if (isRecording) {
      void recorder.stop();
    }
    hasCompleted.current = false;
    clearTimer();
    stopPulseAnimation();
    router.back();
  }, [clearTimer, isRecording, recorder, stopPulseAnimation]);

  useEffect(() => {
    if (!isRecording) return;

    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => {
        const next = prev + 1;
        const boundedTime = Math.min(next, 30);
        recordingTimeRef.current = boundedTime;

        if (next >= 30) {
          void stopAndNavigateToPreview(30);
        }

        return boundedTime;
      });
    }, 1000);

    pulseAnimationRef.current = Animated.loop(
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
    );

    pulseAnimationRef.current.start();

    return () => {
      clearTimer();
      stopPulseAnimation();
    };
  }, [animation, clearTimer, isRecording, stopAndNavigateToPreview, stopPulseAnimation]);

  const interpolatedOpacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const styles = useMemo(() => StyleSheet.create({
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
      flexShrink: 0,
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
      flexShrink: 0,
    },
    buttonIcon: {
      marginRight: 8,
    },
  }), [Colors]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.microphoneContainer, { opacity: interpolatedOpacity }]}>
          <Mic size={64} color={Colors.surface} />
        </Animated.View>

        <View style={styles.timerContainer}>
          <AppText style={styles.timerText}>
            {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:
            {String(recordingTime % 60).padStart(2, '0')}
          </AppText>
          <AppText style={styles.timerLabel}>of 0:30</AppText>
        </View>

        <View style={styles.waveformContainer}>
          {meteringLevels.map((level, i) => {
            const barHeight = isRecording ? Math.max(8, level * 100) : 20;
            return <View key={i} style={[styles.waveformBar, { height: `${barHeight}%` }]} />;
          })}
        </View>

        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <AppText style={styles.recordingText}>Recording...</AppText>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        {!isRecording ? (
          <Button onPress={handleStartRecording} style={styles.startButton}>
            <Mic size={20} color={Colors.text.primary} style={styles.buttonIcon} />
            <AppText style={styles.startButtonText}>Start Recording</AppText>
          </Button>
        ) : (
          <Button variant="danger" onPress={handleStopRecording} style={styles.stopButton}>
            <Square size={20} color={Colors.surface} style={styles.buttonIcon} />
            <AppText style={styles.stopButtonText}>Stop Recording</AppText>
          </Button>
        )}
      </View>
      {modalConfig && (
        <AlertModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          actions={modalConfig.actions}
          onDismiss={() => setModalConfig(null)}
        />
      )}
    </SafeAreaView>
  );
}
