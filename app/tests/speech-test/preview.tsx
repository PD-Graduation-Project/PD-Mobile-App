import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle, Play, RotateCcw } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Colors } from '@/constants/Colors';

export default function SpeechPlayback() {
  const recordingTime = 30; // This would come from state in a real implementation

  const handleUpload = () => {
    router.push('/tests/speech-test/uploading');
  };

  const handleRetake = () => {
    router.push('/tests/speech-test/recording');
  };

  return (
    <Container>
      <AppHeader title="Review Recording" subtitle="Step 3 of 4" />

      <ScrollView style={styles.content}>
        <View style={styles.previewContainer}>
          <CheckCircle size={64} color={Colors.green[500]} />
          <Text style={styles.previewText}>Recording completed successfully</Text>
          <Text style={styles.durationText}>
            Duration: {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}
          </Text>
        </View>

        <View style={styles.playbackCard}>
          <Text style={styles.playbackTitle}>Playback Recording</Text>
          <View style={styles.waveformPlaceholder}>
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
            <View style={styles.waveformBar} />
          </View>
          <Button onPress={() => {}} style={styles.playButton}>
            <Play size={20} color={Colors.surface} style={styles.buttonIcon} />
            <Text style={styles.playButtonText}>Play Recording</Text>
          </Button>
        </View>

        <View style={styles.checklistCard}>
          <Text style={styles.checklistTitle}>Check your recording:</Text>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Audio is clear and audible</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Background noise is minimal</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Speech is spoken clearly</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" onPress={handleUpload} style={styles.uploadButton}>
          <Text style={styles.buttonText}>Upload Recording</Text>
        </Button>
        <TouchableOpacity onPress={handleRetake} style={styles.secondaryButton}>
          <RotateCcw size={20} color={Colors.neutral[700]} style={{ marginRight: 8 }} />
          <Text style={styles.secondaryButtonText}>Record Again</Text>
        </TouchableOpacity>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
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
  waveformPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 64,
    marginBottom: 16,
  },
  waveformBar: {
    flex: 1,
    backgroundColor: Colors.primary[500],
    borderRadius: 2,
    height: '100%',
    maxHeight: 40,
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
  },
});
