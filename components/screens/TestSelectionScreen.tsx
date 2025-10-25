import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { useState } from 'react';
import { Container } from '../ui/Container';
import BackHeader from '../ui/BackHeader';
import TestCard, { TestStatus } from '../ui/TestCard';
import * as Progress from 'react-native-progress';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

interface TestResults {
  spiralDrawing: TestStatus;
  speech: TestStatus;
  tremor: TestStatus;
}

interface TestSelectionProps {
  onBack: () => void;
  onStartTest: (test: string) => void;
  onViewResults: () => void;
}

const TestSelectionScreen = ({ onBack, onStartTest, onViewResults }: TestSelectionProps) => {
  const [testResults, setTestResults] = useState<TestResults>({
    spiralDrawing: 'not-started',
    speech: 'completed',
    tremor: 'not-started',
  });

  const completedCount = Object.values(testResults).filter(
    (status) => status === 'completed'
  ).length;
  const totalCount = 3;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const allTestsCompleted =
    testResults.spiralDrawing === 'completed' &&
    testResults.speech === 'completed' &&
    testResults.tremor === 'completed';

  // Test definitions
  const tests = [
    {
      id: 'spiral-drawing',
      icon: 'pencil' as const,
      title: 'Spiral Drawing Test',
      description: 'Draw a spiral and wave on paper, then photograph it for analysis',
      status: testResults.spiralDrawing,
      color: 'purple' as const,
    },
    {
      id: 'speech',
      icon: 'mic' as const,
      title: 'Voice Analysis Test',
      description: 'Record your voice reading a passage for vocal pattern analysis',
      status: testResults.speech,
      color: 'blue' as const,
    },
    {
      id: 'tremor',
      icon: 'pulse' as const,
      title: 'Tremor Measurement',
      description: "Measure hand tremors using your device's motion sensors",
      status: testResults.tremor,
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
        {tests.map((test) => (
          <TestCard
            key={test.id}
            icon={test.icon}
            title={test.title}
            description={test.description}
            status={test.status}
            color={test.color}
            onPress={() => onStartTest(test.id)}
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
  progressCount: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '600',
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
  viewResultsButton: {
    backgroundColor: '#16A34A',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  viewResultsText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginRight: 8,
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
