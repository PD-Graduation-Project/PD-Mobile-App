import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Camera as CameraIcon } from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { InstructionCard } from '@/components/ui/InstructionCard';
import { useSpiralTestStore } from '@/store/spiralTestStore';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';
import { useTestsStore } from '@/store/testsStore';

export default function SpiralInstructions() {
  const reset = useSpiralTestStore((state) => state.reset);
  const startTest = useTestsStore((state) => state.startTest);

  useEffect(() => {
    // Mark test as in-progress when entering instructions
    startTest('spiral-test');
    // Reset spiral test data
    reset();
  }, [reset, startTest]);

  const handleStart = () => {
    router.push('/tests/spiral-test/camera');
  };

  const handleBack = () => {
    // When going back, reset the test status to not-started
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('spiral-test');
    router.back();
  };

  return (
    <Container>
      <TestHeader title="Spiral Drawing Test" subtitle="Step 1 of 4" onBack={handleBack} />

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

        <InstructionCard
          number={1}
          title="Draw a spiral"
          description="Starting from the center, draw a continuous spiral outward. Try to maintain even spacing between the lines."
        />

        <InstructionCard
          number={2}
          title="Draw a wave"
          description="Below the spiral, draw a smooth horizontal wave pattern across the page."
        />

        <InstructionCard
          number={3}
          title="Take a photo"
          description="Place the paper on a flat surface with good lighting and photograph your drawing."
        />

        <View style={styles.examplePlaceholder}>
          <CameraIcon size={48} color="#9CA3AF" />
          <Text style={styles.placeholderText}>Example spiral and wave drawing</Text>
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            <Text style={styles.tipBold}>Tip:</Text> Take your time and draw naturally. There&apos;s
            no need to rush.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton onPress={handleStart}>I&apos;m Ready - Open Camera</PrimaryButton>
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
