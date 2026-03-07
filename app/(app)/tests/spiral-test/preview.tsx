import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CheckCircle, RotateCcw } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { useSpiralTestStore } from '@/store/spiralTestStore';
import { Container } from '@/components/ui/Container';
import { Colors } from '@/constants/Colors';

export default function SpiralPreview() {
  const capturedImage = useSpiralTestStore((state) => state.capturedImage);

  const handleUpload = () => {
    router.push('/tests/spiral-test/uploading');
  };

  const handleRetake = () => {
    router.back();
  };

  return (
    <Container>
      <AppHeader title="Review Your Photo" subtitle="Step 3 of 4" />

      <ScrollView style={styles.content}>
        <View style={styles.previewContainer}>
          <CheckCircle size={64} color={Colors.green[500]} />
          <Text style={styles.previewText}>Photo captured successfully</Text>
        </View>

        <View style={styles.checklistCard}>
          <Text style={styles.checklistTitle}>Check your photo:</Text>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Drawing is clearly visible</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Good lighting, no shadows</Text>
          </View>
          <View style={styles.checklistItem}>
            <CheckCircle size={16} color={Colors.primary[600]} />
            <Text style={styles.checklistText}>Paper is flat and in focus</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" onPress={handleUpload} style={styles.uploadButton}>
          <Text style={styles.buttonText}>Upload Photo</Text>
        </Button>
        <TouchableOpacity onPress={handleRetake} style={styles.secondaryButton}>
          <RotateCcw size={20} color={Colors.neutral[700]} style={{ marginRight: 8 }} />
          <Text style={styles.secondaryButtonText}>Retake Photo</Text>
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
    minHeight: 300,
    marginBottom: 24,
  },
  previewText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 8,
  },
  checklistCard: {
    backgroundColor: Colors.primary[50],
    borderWidth: 2,
    borderColor: Colors.primary[200],
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  checklistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checklistText: {
    fontSize: 14,
    color: Colors.primary[800],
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
