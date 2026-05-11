import { useRef, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ArrowLeft } from 'lucide-react-native';
import { useSpiralTestStore } from '@/store/spiralTestStore';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/constants/Colors';

export default function SpiralCamera() {
  const Colors = useThemeColors();
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const setCapturedImage = useSpiralTestStore((state) => state.setCapturedImage);

  const handleCapture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        if (photo) {
          setCapturedImage(photo.uri);
          if (testSessionId) {
            router.push({
              pathname: '/tests/spiral-test/preview',
              params: { testSessionId },
            });
            return;
          }
          router.push('/tests/spiral-test/preview');
        }
      } catch (error) {
        console.error('Error taking picture:', error);
      }
    }
  };

  const styles = useMemo(() => StyleSheet.create({
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      backgroundColor: Colors.surface,
    },
    permissionText: {
      fontSize: 16,
      color: Colors.text.secondary,
      textAlign: 'center',
      marginBottom: 24,
    },
    cameraContainer: {
      flex: 1,
      backgroundColor: Colors.neutral[900],
    },
    camera: {
      flex: 1,
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
    },
    cameraHeader: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    backButton: {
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
      color: Colors.surface,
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
      backgroundColor: Colors.surface,
      borderWidth: 4,
      borderColor: 'rgba(255, 255, 255, 0.5)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    captureButtonInner: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: Colors.surface,
      borderWidth: 2,
      borderColor: Colors.neutral[800],
    },
  }), [Colors]);

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <AppText>Requesting camera permission...</AppText>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <AppText style={styles.permissionText}>We need your permission to show the camera</AppText>
        <Button variant="primary" onPress={requestPermission}>
          <AppText>Grant Permission</AppText>
        </Button>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.cameraContainer}>
      <CameraView style={styles.camera} facing="back" ref={cameraRef} />
      <View style={styles.overlay}>
        <View style={styles.cameraHeader}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={Colors.surface} />
          </TouchableOpacity>
        </View>

        <View style={styles.cameraGuide}>
          <View style={styles.guidanceFrame} />
          <View style={styles.guidanceTextContainer}>
            <AppText style={styles.guidanceText}>Position your drawing within the frame</AppText>
          </View>
        </View>

        <View style={styles.cameraFooter}>
          <TouchableOpacity onPress={handleCapture} style={styles.captureButton}>
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
