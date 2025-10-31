import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Container } from '../ui/Container';
import BackHeader from '../ui/BackHeader';
import TestCard, { TestStatus } from '../ui/TestCard';
import * as Progress from 'react-native-progress';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useTestsStore } from '@/store/testsStore';

interface TestSelectionProps {
  onBack: () => void;
  onStartTest: (testId: string) => void;
  onViewResults: () => void;
}

const TestSelectionScreen = ({ onBack, onStartTest, onViewResults }: TestSelectionProps) => {
  // Get state from Zustand store
  const tests = useTestsStore((state) => state.tests);
  const completedCount = useTestsStore((state) => state.getCompletedCount());
  const totalCount = useTestsStore((state) => state.getTotalCount());
  const progress = useTestsStore((state) => state.getProgress());
  const allTestsCompleted = useTestsStore((state) => state.areAllTestsCompleted());

  // Test definitions
  const testDefinitions = [
    {
      id: 'spiral-test',
      icon: 'pencil' as const,
      title: 'Spiral Drawing Test',
      description: 'Draw a spiral and wave on paper, then photograph it for analysis',
      color: 'purple' as const,
    },
    {
      id: 'speech-test',
      icon: 'mic' as const,
      title: 'Voice Analysis Test',
      description: 'Record your voice reading a passage for vocal pattern analysis',
      color: 'blue' as const,
    },
    {
      id: 'tremor-test',
      icon: 'pulse' as const,
      title: 'Tremor Measurement',
      description: "Measure hand tremors using your device's motion sensors",
      color: 'orange' as const,
    },
  ];

  return (
    <Container>
      <BackHeader
        title="Test Selection"
        subtitle="Complete all three tests for comprehensive analysis"
        onBack={onBack}>
        <View>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Badge text={`${completedCount}/${totalCount} completed`} variant="default" />
          </View>
          <Progress.Bar
            progress={progress}
            color="#2563EB"
            unfilledColor="#E5E7EB"
            borderWidth={0}
            height={8}
            width={null}
          />
        </View>
      </BackHeader>

      {/* Test Cards */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {testDefinitions.map((testDef) => (
          <TestCard
            key={testDef.id}
            icon={testDef.icon}
            title={testDef.title}
            description={testDef.description}
            status={tests[testDef.id]?.status || 'not-started'}
            color={testDef.color}
            onPress={() => onStartTest(testDef.id)}
          />
        ))}
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.bottomContainer}>
        {allTestsCompleted ? (
          <Button
            variant="success"
            size="lg"
            onPress={onViewResults}
            icon="chevron-forward"
            iconPosition="right">
            View Results
          </Button>
        ) : (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>Complete all three tests to view your results</Text>
          </View>
        )}
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: 'white',
  },
  infoCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#1E40AF',
    textAlign: 'center',
  },
});

export default TestSelectionScreen;
