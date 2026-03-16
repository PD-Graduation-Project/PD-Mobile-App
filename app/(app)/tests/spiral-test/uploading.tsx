import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Upload, CheckCircle, XCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { apiClient } from '@/services/apiClient';
import { useTestsStore } from '@/store/testsStore';
import { useSpiralTestStore } from '@/store/spiralTestStore';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { queryClient } from '@/providers/QueryProvider';

type Stage = 'uploading' | 'done' | 'error';

export default function SpiralUploading() {
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const capturedImage = useSpiralTestStore((state) => state.capturedImage);
  const resetSpiral = useSpiralTestStore((state) => state.reset);
  const completeTest = useTestsStore((state) => state.completeTest);
  const groupId = useActiveGroupStore((state) => state.groupId);

  const [stage, setStage] = useState<Stage>('uploading');
  const [errorMessage, setErrorMessage] = useState('');
  const hasRun = useRef(false);

  // Block hardware back throughout
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    void (async () => {
      try {
        if (!capturedImage) throw new Error('No image captured');
        if (!groupId) throw new Error('No active test group — please return to test selection');

        // 1. Use existing reset session when available; otherwise create a new session
        const existingId = testSessionId ? Number(testSessionId) : NaN;
        const sessionId = Number.isFinite(existingId)
          ? existingId
          : (
              await apiClient.tests.create({
                group_id: groupId,
                test_type: 'drawing',
              })
            ).id;

        // 2. Build FormData — both hands required by backend
        const form = new FormData();
        const filename = capturedImage.split('/').pop() ?? 'spiral.jpg';
        const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
        const mimeMap: Record<string, string> = {
          jpg: 'image/jpeg',
          jpeg: 'image/jpeg',
          png: 'image/png',
        };
        const mime = mimeMap[ext] ?? 'image/jpeg';

        const imageBlob = { uri: capturedImage, name: filename, type: mime } as unknown as Blob;
        form.append('spiral_left', imageBlob);
        form.append('spiral_right', imageBlob);

        // 3. Upload to /tests/<id>/drawings
        await apiClient.tests.uploadDrawings(sessionId, form);

        // 4. Call /tests/<id>/complete to trigger inference
        await apiClient.tests.complete(sessionId);

        // Invalidate groups cache so home screen sees the updated group status
        void queryClient.invalidateQueries({ queryKey: ['groups'] });

        completeTest('spiral-test', {});
        resetSpiral();
        setStage('done');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setErrorMessage(msg);
        setStage('error');
      }
    })();
  }, [capturedImage, completeTest, groupId, resetSpiral, testSessionId]);

  const handleDone = () => {
    router.dismissAll();
    router.replace('/(app)/test-selection');
  };

  if (stage === 'uploading') {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ gestureEnabled: false }} />
        <View style={styles.iconContainer}>
          <Upload size={48} color={Colors.purple[600]} />
        </View>
        <AppText style={styles.title}>Uploading Drawing...</AppText>
        <AppText style={styles.description}>
          Please wait while we upload and analyze your spiral drawing.
        </AppText>
        <View style={styles.dotRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </SafeAreaView>
    );
  }

  if (stage === 'error') {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ gestureEnabled: false }} />
        <View style={styles.iconContainer}>
          <XCircle size={48} color={Colors.red[500]} />
        </View>
        <AppText style={styles.title}>Upload Failed</AppText>
        <AppText style={styles.description}>{errorMessage}</AppText>
        <View style={styles.footer}>
          <Button variant="danger" onPress={handleDone}>
            <AppText style={styles.buttonText}>Go Back</AppText>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  // done
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View style={styles.iconContainer}>
        <CheckCircle size={48} color={Colors.green[500]} />
      </View>
      <AppText style={styles.title}>Drawing Test Submitted!</AppText>
      <AppText style={styles.description}>
        Your spiral drawing has been uploaded and sent for analysis.
      </AppText>
      <View style={styles.footer}>
        <Button variant="primary" onPress={handleDone}>
          <AppText style={styles.buttonText}>Back to Tests</AppText>
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: Colors.surface,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: 12,
    width: '100%',
  },
  description: {
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 32,
    width: '100%',
  },
  dotRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.neutral[300],
  },
  dotActive: {
    backgroundColor: Colors.purple[500],
  },
  footer: {
    width: '100%',
    marginTop: 8,
  },
  buttonText: {
    color: Colors.surface,
    fontWeight: '600',
    fontSize: 16,
    flexShrink: 0,
  },
});
