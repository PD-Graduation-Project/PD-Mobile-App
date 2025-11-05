import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle, Play, RotateCcw } from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Container } from '@/components/ui/Container';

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
      <TestHeader title="Review Recording" subtitle="Step 3 of 4" />

      <ScrollView style={styles.content}>
        <View style={styles.previewContainer}>
          <CheckCircle size={64} color="#10B981" />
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
          <PrimaryButton style={styles.playButton}>
            <Play size={20} color="#FFFFFF" style={styles.buttonIcon} />
            <Text style={styles.playButtonText}>Play Recording</Text>
          </PrimaryButton>
        </View>

        <View style={styles.checklistCard}>
          <Text style={styles.checklistTitle}>Check your recording:</Text>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color="#2563EB" />
            <Text style={styles.checklistText}>Audio is clear and audible</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color="#2563EB" />
            <Text style={styles.checklistText}>Background noise is minimal</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color="#2563EB" />
            <Text style={styles.checklistText}>Speech is spoken clearly</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton onPress={handleUpload} style={styles.uploadButton}>
          <Text style={styles.buttonText}>Upload Recording</Text>
        </PrimaryButton>
        <TouchableOpacity onPress={handleRetake} style={styles.secondaryButton}>
          <RotateCcw size={20} color="#374151" style={{ marginRight: 8 }} />
          <Text style={styles.secondaryButtonText}>Record Again</Text>
        </TouchableOpacity>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  previewContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    marginBottom: 24,
  },
  previewText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    marginBottom: 8,
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  playbackCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  playbackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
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
    backgroundColor: '#3B82F6',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginRight: 8,
  },
  checklistCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 2,
    borderColor: '#BBF7D0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  checklistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 12,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checklistText: {
    fontSize: 14,
    color: '#14532D',
    marginLeft: 8,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    height: 48,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});