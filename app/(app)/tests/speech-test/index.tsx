import { useEffect, useMemo } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Mic } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { InstructionCard } from '@/components/ui/InstructionCard';
import { useTestsStore } from '@/store/testsStore';
import { Container } from '@/components/ui/Container';
import { useThemeColors } from '@/constants/Colors';

export default function SpeechInstructions() {
  const Colors = useThemeColors();
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const startTest = useTestsStore((state) => state.startTest);

  useEffect(() => {
    startTest('speech-test');
  }, [startTest]);

  const handleStart = () => {
    if (testSessionId) {
      router.push({
        pathname: '/tests/speech-test/recording',
        params: { testSessionId },
      });
      return;
    }
    router.push('/tests/speech-test/recording');
  };

  const handleBack = () => {
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('speech-test');
    router.back();
  };

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.surface,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 24,
    },
    needsCard: {
      backgroundColor: Colors.purple[50],
      borderWidth: 2,
      borderColor: Colors.purple[200],
      borderRadius: 16,
      padding: 24,
      marginBottom: 24,
    },
    needsTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.purple[900],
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
      backgroundColor: Colors.purple[700],
      marginTop: 6,
      marginRight: 8,
    },
    needsText: {
      flex: 1,
      fontSize: 14,
      color: Colors.purple[800],
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: Colors.text.primary,
      marginBottom: 16,
    },
    examplePlaceholder: {
      backgroundColor: Colors.neutral[100],
      borderRadius: 16,
      padding: 32,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 200,
      marginVertical: 16,
    },
    placeholderText: {
      fontSize: 14,
      color: Colors.text.tertiary,
      marginTop: 8,
    },
    tipCard: {
      backgroundColor: Colors.yellow[50],
      borderWidth: 2,
      borderColor: Colors.yellow[200],
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
    },
    tipText: {
      fontSize: 14,
      color: Colors.yellow[900],
    },
    tipBold: {
      fontWeight: '600',
    },
    footer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
  }), [Colors]);

  return (
    <Container>
      <AppHeader title="Voice Analysis Test" subtitle="Step 1 of 4" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.needsCard}>
          <AppText style={styles.needsTitle}>What you&apos;ll need:</AppText>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>A quiet location</AppText>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>A device with a working microphone</AppText>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText style={styles.needsText}>Good audio quality</AppText>
          </View>
        </View>

        <AppText style={styles.sectionTitle}>Instructions:</AppText>

        <InstructionCard
          number={1}
          title="Find a quiet space"
          description="Choose a location with minimal background noise for accurate voice analysis."
        />

        <InstructionCard
          number={2}
          title="Hold your device"
          description="Hold your phone at a comfortable distance with the microphone unobstructed."
        />

        <InstructionCard
          number={3}
          title="Read the passage"
          description="Speak clearly and naturally, reading the displayed text at your normal pace."
        />

        <View style={styles.examplePlaceholder}>
          <Mic size={48} color={Colors.text.tertiary} />
          <AppText style={styles.placeholderText}>Voice recording example</AppText>
        </View>

        <View style={styles.tipCard}>
          <AppText style={styles.tipText}>
            <AppText style={styles.tipBold}>Tip:</AppText> Speak naturally as you would in a normal
            conversation. Don&apos;t worry about being perfect.
          </AppText>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="danger" onPress={handleStart}>
          <AppText>Start Recording</AppText>
        </Button>
      </View>
    </Container>
  );
}
