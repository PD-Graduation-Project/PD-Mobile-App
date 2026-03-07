import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Mic } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { InstructionCard } from '@/components/ui/InstructionCard';
import { useTestsStore } from '@/store/testsStore';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';
import { Colors } from '@/constants/Colors';

export default function SpeechInstructions() {
  const startTest = useTestsStore((state) => state.startTest);

  useEffect(() => {
    // Mark test as in-progress when entering instructions
    startTest('speech-test');
  }, [startTest]);

  const handleStart = () => {
    router.push('/tests/speech-test/recording');
  };

  const handleBack = () => {
    // When going back, reset the test status to not-started
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('speech-test');
    router.back();
  };

  return (
    <Container>
      <AppHeader title="Voice Analysis Test" subtitle="Step 1 of 4" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.needsCard}>
          <Text style={styles.needsTitle}>What you&apos;ll need:</Text>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>A quiet location</Text>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>A device with a working microphone</Text>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>Good audio quality</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Instructions:</Text>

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
          <Text style={styles.placeholderText}>Voice recording example</Text>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            <Text style={styles.tipBold}>Tip:</Text> Speak naturally as you would in a normal
            conversation. Don&apos;t worry about being perfect.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="danger" onPress={handleStart}>
          Start Recording
        </Button>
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
});
