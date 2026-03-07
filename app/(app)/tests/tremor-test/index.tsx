import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Activity, Smartphone } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useEffect } from 'react';
import { useTestsStore } from '@/store/testsStore';
import { Colors } from '@/constants/Colors';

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
      <AppHeader title="Tremor Measurement" subtitle="Step 1 of 4" onBack={handleBack} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.needsCard}>
          <Text style={styles.needsTitle}>What you&apos;ll need:</Text>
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
              The phone&apos;s motion sensors will detect hand movements and tremors.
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
              You&apos;ll be asked to perform simple hand movements and hold positions.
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
          <Smartphone size={64} color={Colors.orange[500]} style={styles.illustrationIcon} />
          <Text style={styles.illustrationText}>Hold phone comfortably in your dominant hand</Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            <Text style={styles.noteBold}>Note:</Text> Make sure you&apos;re in a comfortable
            position before starting. The test cannot be paused once begun.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="primary" onPress={handleStart}>
          <Activity size={20} color={Colors.surface} style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Start Sensor Test</Text>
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
    backgroundColor: Colors.orange[50],
    borderWidth: 2,
    borderColor: Colors.orange[200],
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  needsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.orange[800],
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
    backgroundColor: Colors.orange[500],
    marginTop: 6,
    marginRight: 8,
  },
  needsText: {
    flex: 1,
    fontSize: 14,
    color: Colors.orange[800],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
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
    backgroundColor: Colors.orange[500],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  illustrationCard: {
    backgroundColor: Colors.orange[100],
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
    color: Colors.orange[800],
    textAlign: 'center',
  },
  noteCard: {
    backgroundColor: Colors.yellow[50],
    borderWidth: 2,
    borderColor: Colors.yellow[200],
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  noteText: {
    fontSize: 14,
    color: Colors.yellow[900],
  },
  noteBold: {
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});
