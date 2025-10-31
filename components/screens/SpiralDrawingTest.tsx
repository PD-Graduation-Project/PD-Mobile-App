import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';

import {
  ArrowLeft,
  Camera as CameraIcon,
  CheckCircle,
  Upload,
  RotateCcw,
} from 'lucide-react-native';

interface SpiralDrawingTestProps {
  onComplete: () => void;
  onBack: () => void;
}

export default function SpiralDrawingTest({ onComplete, onBack }: SpiralDrawingTestProps) {
  const [step, setStep] = useState<
    'instructions' | 'camera' | 'preview' | 'uploading' | 'complete'
  >('instructions');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const progressAnim = useState(new Animated.Value(0))[0];

  const handleCapture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        if (photo) {
          setCapturedImage(photo.uri);
          setStep('preview');
        }
      } catch (error) {
        console.error('Error taking picture:', error);
      }
    }
  };

  const handleUpload = () => {
    setStep('uploading');
    setUploadProgress(0);

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);

      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 200,
        useNativeDriver: false,
      }).start();

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => setStep('complete'), 500);
      }
    }, 200);
  };

  // Instructions Screen
  if (step === 'instructions') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Spiral Drawing Test</Text>
          <Text style={styles.subtitle}>Step 1 of 4</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.needsCard}>
            <Text style={styles.needsTitle}>What you&apos;ll need:</Text>
            <View style={styles.listItem}>
              <View style={styles.bullet} />
              <Text style={styles.needsText}>A blank sheet of white paper</Text>
            </View>
            <View style={styles.listItem}>
              <View style={styles.bullet} />
              <Text style={styles.needsText}>A black or blue pen</Text>
            </View>
            <View style={styles.listItem}>
              <View style={styles.bullet} />
              <Text style={styles.needsText}>Good lighting for photography</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Instructions:</Text>

          <View style={styles.instructionCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Draw a spiral</Text>
              <Text style={styles.stepDescription}>
                Starting from the center, draw a continuous spiral outward. Try to maintain even
                spacing between the lines.
              </Text>
            </View>
          </View>

          <View style={styles.instructionCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Draw a wave</Text>
              <Text style={styles.stepDescription}>
                Below the spiral, draw a smooth horizontal wave pattern across the page.
              </Text>
            </View>
          </View>

          <View style={styles.instructionCard}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Take a photo</Text>
              <Text style={styles.stepDescription}>
                Place the paper on a flat surface with good lighting and photograph your drawing.
              </Text>
            </View>
          </View>

          <View style={styles.examplePlaceholder}>
            <CameraIcon size={48} color="#9CA3AF" />
            <Text style={styles.placeholderText}>Example spiral and wave drawing</Text>
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              <Text style={styles.tipBold}>Tip:</Text> Take your time and draw naturally.
              There&apos;s no need to rush.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => setStep('camera')} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>I&apos;m Ready - Open Camera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Camera Screen
  if (step === 'camera') {
    if (!permission) {
      return (
        <View style={styles.container}>
          <Text>Requesting camera permission...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <SafeAreaView style={[styles.container, styles.centeredContainer]}>
          <Text style={styles.permissionText}>We need your permission to show the camera</Text>
          <TouchableOpacity onPress={requestPermission} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing="back" ref={cameraRef}>
          <View style={styles.cameraHeader}>
            <TouchableOpacity
              onPress={() => setStep('instructions')}
              style={styles.cameraBackButton}>
              <ArrowLeft size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.cameraGuide}>
            <View style={styles.guidanceFrame} />
            <View style={styles.guidanceTextContainer}>
              <Text style={styles.guidanceText}>Position your drawing within the frame</Text>
            </View>
          </View>

          <View style={styles.cameraFooter}>
            <TouchableOpacity onPress={handleCapture} style={styles.captureButton}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  // Preview Screen
  if (step === 'preview') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Review Your Photo</Text>
          <Text style={styles.subtitle}>Step 3 of 4</Text>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.previewContainer}>
            <CheckCircle size={64} color="#10B981" />
            <Text style={styles.previewText}>Photo captured successfully</Text>
          </View>

          <View style={styles.checklistCard}>
            <Text style={styles.checklistTitle}>Check your photo:</Text>
            <View style={styles.checklistItem}>
              <CheckCircle size={16} color="#2563EB" />
              <Text style={styles.checklistText}>Drawing is clearly visible</Text>
            </View>
            <View style={styles.checklistItem}>
              <CheckCircle size={16} color="#2563EB" />
              <Text style={styles.checklistText}>Good lighting, no shadows</Text>
            </View>
            <View style={styles.checklistItem}>
              <CheckCircle size={16} color="#2563EB" />
              <Text style={styles.checklistText}>Paper is flat and in focus</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleUpload} style={styles.primaryButton}>
            <Upload size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.primaryButtonText}>Upload Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setStep('camera')} style={styles.secondaryButton}>
            <RotateCcw size={20} color="#374151" style={{ marginRight: 8 }} />
            <Text style={styles.secondaryButtonText}>Retake Photo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Uploading Screen
  if (step === 'uploading') {
    return (
      <SafeAreaView style={[styles.container, styles.centeredContainer]}>
        <View style={styles.uploadIconContainer}>
          <Upload size={40} color="#9333EA" />
        </View>
        <Text style={styles.title}>Analyzing Drawing...</Text>
        <Text style={styles.uploadDescription}>
          Please wait while we process your spiral drawing
        </Text>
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
          <Text style={styles.progressText}>{uploadProgress}%</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Complete Screen
  if (step === 'complete') {
    return (
      <SafeAreaView style={[styles.container, styles.centeredContainer]}>
        <View style={styles.completeIconContainer}>
          <CheckCircle size={56} color="#10B981" />
        </View>
        <Text style={styles.title}>Test Completed!</Text>
        <Text style={styles.uploadDescription}>
          Your spiral drawing has been successfully analyzed and saved.
        </Text>
        <View style={styles.completeFooter}>
          <TouchableOpacity onPress={onComplete} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Back to Tests</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centeredContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    marginLeft: -8,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  needsCard: {
    backgroundColor: '#FAF5FF',
    borderWidth: 2,
    borderColor: '#E9D5FF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  needsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#581C87',
    marginBottom: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7C3AED',
    marginTop: 6,
    marginRight: 8,
  },
  needsText: {
    flex: 1,
    fontSize: 14,
    color: '#6B21A8',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 16,
  },
  instructionCard: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  examplePlaceholder: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    marginVertical: 16,
  },
  placeholderText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  tipCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  tipText: {
    fontSize: 14,
    color: '#78350F',
  },
  tipBold: {
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  primaryButton: {
    height: 56,
    backgroundColor: '#9333EA',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  primaryButtonText: {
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
  permissionText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  cameraHeader: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  cameraBackButton: {
    width: 40,
    height: 40,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraGuide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guidanceFrame: {
    width: 280,
    height: 280,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 16,
    borderStyle: 'dashed',
  },
  guidanceTextContainer: {
    position: 'absolute',
    bottom: 32,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
  },
  guidanceText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  cameraFooter: {
    paddingVertical: 32,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1F2937',
  },
  previewContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
    marginBottom: 24,
  },
  previewText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
  checklistCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  checklistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 12,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checklistText: {
    fontSize: 14,
    color: '#1E40AF',
    marginLeft: 8,
  },
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  uploadDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  progressContainer: {
    width: '100%',
    maxWidth: 280,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  completeIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  completeFooter: {
    width: '100%',
    marginTop: 32,
  },
});
