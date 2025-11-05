import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Mic } from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { InstructionCard } from '@/components/ui/InstructionCard';
import { useTestsStore } from '@/store/testsStore';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';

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
      <TestHeader title="Voice Analysis Test" subtitle="Step 1 of 4" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.needsCard}>
          <Text style={styles.needsTitle}>What you'll need:</Text>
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
          <Mic size={48} color="#9CA3AF" />
          <Text style={styles.placeholderText}>Voice recording example</Text>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            <Text style={styles.tipBold}>Tip:</Text> Speak naturally as you would in a normal conversation. Don't worry about being perfect.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton onPress={handleStart}>
          Start Recording
        </PrimaryButton>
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
});