import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { CheckCircle, Pause, Play, RotateCcw } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import { Container } from '@/components/ui/Container';
import { useThemeColors } from '@/constants/Colors';

export default function SpeechPlayback() {
  const Colors = useThemeColors();
  const {
    recordingUri: rawRecordingUri,
    duration: rawDuration,
    waveform: rawWaveform,
    testSessionId: rawTestSessionId,
  } = useLocalSearchParams<{
    recordingUri?: string | string[];
    duration?: string | string[];
    waveform?: string | string[];
    testSessionId?: string | string[];
  }>();

  const recordingUri = Array.isArray(rawRecordingUri) ? rawRecordingUri[0] : rawRecordingUri;
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const recordingDuration = useMemo(() => {
    const raw = Array.isArray(rawDuration) ? rawDuration[0] : rawDuration;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  }, [rawDuration]);

  const waveformData = useMemo(() => {
    try {
      const raw = Array.isArray(rawWaveform) ? rawWaveform[0] : rawWaveform;
      if (!raw) return [];
      const parsed = JSON.parse(raw) as number[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawWaveform]);

  const [audioReady, setAudioReady] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    actions: { label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger' }[];
    onDismiss?: () => void;
  } | null>(null);

  useEffect(() => {
    setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    }).then(() => setAudioReady(true));
  }, []);

  const player = useAudioPlayer(audioReady ? (recordingUri ?? null) : null, {
    updateInterval: 0.1,
  });
  const status = useAudioPlayerStatus(player);

  const isPlaying = status.playing;
  const elapsedSeconds = Math.floor(status.currentTime);
  const playbackProgress = status.duration > 0 ? status.currentTime / status.duration : 0;

  const handlePlayPause = useCallback(() => {
    if (!recordingUri) {
      setModalConfig({
        visible: true,
        title: 'Playback Error',
        message: 'Recording not found. Please record again.',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
      return;
    }

    if (isPlaying) {
      player.pause();
    } else {
      if (status.currentTime >= status.duration && status.duration > 0) {
        player.seekTo(0);
      }
      player.play();
    }
  }, [isPlaying, player, recordingUri, status.currentTime, status.duration]);

  const handleUpload = () => {
    if (!recordingUri) {
      setModalConfig({
        visible: true,
        title: 'Missing Recording',
        message: 'No recording available to upload.',
        actions: [{ label: 'OK', onPress: () => setModalConfig(null) }],
      });
      return;
    }

    router.push({
      pathname: '/tests/speech-test/uploading',
      params: {
        recordingUri,
        ...(testSessionId ? { testSessionId } : {}),
      },
    });
  };

  const handleRetake = () => {
    router.replace('/tests/speech-test/recording');
  };

  useEffect(() => {
    if (!recordingUri) {
      setModalConfig({
        visible: true,
        title: 'Playback Error',
        message: 'Recording not found. Please record again.',
        actions: [
          {
            label: 'OK',
            onPress: () => {
              setModalConfig(null);
              router.replace('/tests/speech-test/recording');
            },
          },
        ],
      });
    }
  }, [recordingUri]);

  const activeBarIndex =
    waveformData.length > 0 ? Math.floor(playbackProgress * (waveformData.length - 1)) : -1;

  const styles = useMemo(() => StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 24,
    },
    previewContainer: {
      backgroundColor: Colors.neutral[100],
      borderRadius: 16,
      padding: 32,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 200,
      marginBottom: 24,
    },
    previewText: {
      fontSize: 14,
      color: Colors.text.secondary,
      marginTop: 8,
      marginBottom: 8,
    },
    durationText: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.text.primary,
    },
    playbackCard: {
      backgroundColor: Colors.primary[50],
      borderWidth: 2,
      borderColor: Colors.primary[200],
      borderRadius: 16,
      padding: 24,
      marginBottom: 24,
    },
    playbackTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.text.primary,
      marginBottom: 16,
      textAlign: 'center',
    },
    waveformContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      height: 64,
      marginBottom: 16,
    },
    waveformBar: {
      flex: 1,
      borderRadius: 2,
      minHeight: 4,
      maxHeight: '100%',
    },
    waveformBarPlaceholder: {
      backgroundColor: Colors.primary[300],
      height: '40%',
    },
    playbackProgressText: {
      textAlign: 'center',
      fontSize: 14,
      color: Colors.text.secondary,
      marginBottom: 12,
    },
    playButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    playButtonText: {
      color: Colors.surface,
      fontSize: 16,
      fontWeight: '600',
      flexShrink: 0,
    },
    buttonIcon: {
      marginRight: 8,
    },
    checklistCard: {
      backgroundColor: Colors.green[50],
      borderWidth: 2,
      borderColor: Colors.green[200],
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    checklistTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.green[800],
      marginBottom: 12,
    },
    checklistItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    checklistText: {
      fontSize: 14,
      color: Colors.green[900],
      marginLeft: 8,
    },
    footer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    buttonText: {
      color: Colors.surface,
      fontSize: 16,
      fontWeight: '600',
      flexShrink: 0,
    },
    secondaryButton: {
      height: 48,
      borderWidth: 2,
      borderColor: Colors.border,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    },
    secondaryButtonText: {
      color: Colors.neutral[700],
      fontSize: 16,
      fontWeight: '600',
      flexShrink: 0,
    },
  }), [Colors]);

  return (
    <Container>
      <AppHeader title="Review Recording" subtitle="Step 3 of 4" />

      <ScrollView style={styles.content}>
        <View style={styles.previewContainer}>
          <CheckCircle size={64} color={Colors.green[500]} />
          <AppText style={styles.previewText}>Recording completed successfully</AppText>
          <AppText style={styles.durationText}>
            Duration: {Math.floor(recordingDuration / 60)}:
            {String(recordingDuration % 60).padStart(2, '0')}
          </AppText>
        </View>

        <View style={styles.playbackCard}>
          <AppText style={styles.playbackTitle}>Playback Recording</AppText>
          <View style={styles.waveformContainer}>
            {waveformData.length > 0
              ? waveformData.map((level, i) => {
                  const barHeight = Math.max(8, level * 100);
                  const isPast = isPlaying ? i <= activeBarIndex : false;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.waveformBar,
                        {
                          height: `${barHeight}%`,
                          backgroundColor: isPast ? Colors.primary[600] : Colors.primary[300],
                        },
                      ]}
                    />
                  );
                })
              : Array.from({ length: 10 }).map((_, i) => (
                  <View key={i} style={[styles.waveformBar, styles.waveformBarPlaceholder]} />
                ))}
          </View>
          <AppText style={styles.playbackProgressText}>
            {Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, '0')} /{' '}
            {Math.floor(recordingDuration / 60)}:{String(recordingDuration % 60).padStart(2, '0')}
          </AppText>
          <Button onPress={handlePlayPause} style={styles.playButton}>
            {isPlaying ? (
              <Pause size={20} color={Colors.surface} style={styles.buttonIcon} />
            ) : (
              <Play size={20} color={Colors.surface} style={styles.buttonIcon} />
            )}
            <AppText style={styles.playButtonText}>
              {isPlaying ? 'Pause Recording' : 'Play Recording'}
            </AppText>
          </Button>
        </View>

        <View style={styles.checklistCard}>
          <AppText style={styles.checklistTitle}>Check your recording:</AppText>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <AppText style={styles.checklistText}>Audio is clear and audible</AppText>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <AppText style={styles.checklistText}>Background noise is minimal</AppText>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <AppText style={styles.checklistText}>Speech is spoken clearly</AppText>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" onPress={handleUpload} style={styles.uploadButton}>
          <AppText style={styles.buttonText}>Upload Recording</AppText>
        </Button>
        <TouchableOpacity onPress={handleRetake} style={styles.secondaryButton}>
          <RotateCcw size={20} color={Colors.neutral[700]} style={{ marginRight: 8 }} />
          <AppText style={styles.secondaryButtonText}>Record Again</AppText>
        </TouchableOpacity>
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
    </Container>
  );
}
