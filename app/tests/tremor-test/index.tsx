import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Activity, Smartphone } from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';
import { useTestsStore } from '@/store/testsStore';

export default function TremorInstructions() {
  const startTest = useTestsStore((state) => state.startTest);

  useEffect(() => {
    // Mark test as in-progress when entering instructions
    startTest('tremor-test');
  }, [startTest]);

  const handleStart = () => {
    router.push('/tests/tremor-test/connecting');
  };

  const handleBack = () => {
    // When going back, reset the test status to not-started
    const resetTest = useTestsStore.getState().resetTest;
    resetTest('tremor-test');
    router.back();
  };

  return (
    <Container>
      <TestHeader title="Tremor Measurement" subtitle="Step 1 of 4" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.needsCard}>
          <Text style={styles.needsTitle}>What you'll need:</Text>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>Your smartphone (this device)</Text>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>A comfortable seated position</Text>
          </View>
          <View style={styles.listItem}>
            <View style={styles.bullet} />
            <Text style={styles.needsText}>About 2 minutes of uninterrupted time</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Instructions:</Text>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Hold your phone</Text>
            <Text style={styles.stepDescription}>
              The phone's motion sensors will detect hand movements and tremors.
            </Text>
          </View>
        </View>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>2</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Follow the instructions</Text>
            <Text style={styles.stepDescription}>
              You'll be asked to perform simple hand movements and hold positions.
            </Text>
          </View>
        </View>

        <View style={styles.instructionStep}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>3</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Stay relaxed</Text>
            <Text style={styles.stepDescription}>
              Perform movements naturally. The test measures your normal hand stability.
            </Text>
          </View>
        </View>

        {/* Illustration */}
        <View style={styles.illustrationCard}>
          <Smartphone size={64} color="#F97316" style={styles.illustrationIcon} />
          <Text style={styles.illustrationText}>
            Hold phone comfortably in your dominant hand
          </Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            <Text style={styles.noteBold}>Note:</Text> Make sure you're in a comfortable position before starting. The test cannot be paused once begun.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton onPress={handleStart}>
          <Activity size={20} color="#FFFFFF" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Start Sensor Test</Text>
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
    backgroundColor: '#FFF7ED',
    borderWidth: 2,
    borderColor: '#FED7AA',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  needsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9A3412',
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
    backgroundColor: '#F97316',
    marginTop: 6,
    marginRight: 8,
  },
  needsText: {
    flex: 1,
    fontSize: 14,
    color: '#9A3412',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 16,
  },
  instructionStep: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    backgroundColor: '#F97316',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  illustrationCard: {
    backgroundColor: '#FFEDD5',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
    marginBottom: 16,
  },
  illustrationIcon: {
    marginBottom: 12,
  },
  illustrationText: {
    fontSize: 14,
    color: '#9A3412',
    textAlign: 'center',
  },
  noteCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  noteText: {
    fontSize: 14,
    color: '#78350F',
  },
  noteBold: {
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});