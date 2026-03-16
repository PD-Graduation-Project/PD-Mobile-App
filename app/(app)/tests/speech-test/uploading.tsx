import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, BackHandler, Alert } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Upload, CheckCircle, XCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import { Colors } from '@/constants/Colors';
import { apiClient } from '@/services/apiClient';
import { useTestsStore } from '@/store/testsStore';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { queryClient } from '@/providers/QueryProvider';

type Stage = 'uploading' | 'done' | 'error';

export default function SpeechUploading() {
  const { recordingUri: rawUri, testSessionId: rawTestSessionId } = useLocalSearchParams<{
    recordingUri?: string | string[];
    testSessionId?: string | string[];
  }>();
  const recordingUri = Array.isArray(rawUri) ? rawUri[0] : rawUri;
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const [stage, setStage] = useState<Stage>('uploading');
  const [errorMessage, setErrorMessage] = useState('');
  const completeTest = useTestsStore((state) => state.completeTest);
  const groupId = useActiveGroupStore((state) => state.groupId);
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
        if (!recordingUri) throw new Error('No recording found');
        if (!groupId) throw new Error('No active test group — please return to test selection');

        // 1. Use existing reset session when available; otherwise create a new session
        const existingId = testSessionId ? Number(testSessionId) : NaN;
        const sessionId = Number.isFinite(existingId)
          ? existingId
          : (await apiClient.tests.create({ group_id: groupId, test_type: 'voice' })).id;

        // 2. Build FormData with the audio file
        const form = new FormData();
        const filename = recordingUri.split('/').pop() ?? 'recording.m4a';
        const ext = filename.split('.').pop()?.toLowerCase() ?? 'm4a';
        const mimeMap: Record<string, string> = {
          wav: 'audio/wav',
          mp3: 'audio/mpeg',
          m4a: 'audio/mp4',
        };
        const mime = mimeMap[ext] ?? 'audio/mp4';

        form.append('audio', { uri: recordingUri, name: filename, type: mime } as unknown as Blob);

        // 3. Upload to /tests/<id>/voice
        await apiClient.tests.uploadVoice(sessionId, form);

        // 4. Call /tests/<id>/complete to trigger inference
        await apiClient.tests.complete(sessionId);

        // Invalidate groups cache so home screen sees the updated group status
        void queryClient.invalidateQueries({ queryKey: ['groups'] });

        completeTest('speech-test', {});
        setStage('done');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setErrorMessage(msg);
        setStage('error');
      }
    })();
  }, [completeTest, groupId, recordingUri, testSessionId]);

  const handleDone = () => {
    router.dismissAll();
    router.replace('/(app)/test-selection');
  };

  const handleRetry = () => {
    router.dismissAll();
    router.replace('/(app)/test-selection');
  };

  if (stage === 'uploading') {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ gestureEnabled: false }} />
        <View style={styles.iconContainer}>
          <Upload size={48} color={Colors.primary[500]} />
        </View>
        <AppText style={styles.title}>Uploading Voice Recording...</AppText>
        <AppText style={styles.description}>
          Please wait while we upload and analyze your recording.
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
          <Button variant="danger" onPress={handleRetry}>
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
      <AppText style={styles.title}>Voice Test Submitted!</AppText>
      <AppText style={styles.description}>
        Your recording has been uploaded and sent for analysis.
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
    backgroundColor: Colors.primary[500],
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
