import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Activity, ChevronRight, Mic, Pencil } from 'lucide-react-native';
import { Container } from '../ui/Container';
import { AppHeader } from '../ui/AppHeader';
import TestCard, { TestStatus } from '../ui/TestCard';
import * as Progress from 'react-native-progress';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useTestsStore } from '@/store/testsStore';
import { Colors } from '@/constants/Colors';
import { BorderRadius, IconSize, Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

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
      icon: <Pencil size={IconSize.xl} color={Colors.purple[600]} />,
      title: 'Spiral Drawing Test',
      description: 'Draw a spiral and wave on paper, then photograph it for analysis',
      color: 'purple' as const,
    },
    {
      id: 'speech-test',
      icon: <Mic size={IconSize.xl} color={Colors.primary[600]} />,
      title: 'Voice Analysis Test',
      description: 'Record your voice reading a passage for vocal pattern analysis',
      color: 'blue' as const,
    },
    {
      id: 'tremor-test',
      icon: <Activity size={IconSize.xl} color={Colors.orange[600]} />,
      title: 'Tremor Measurement',
      description: "Measure hand tremors using your device's motion sensors",
      color: 'orange' as const,
    },
  ];

  return (
    <Container>
      <AppHeader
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
            color={Colors.primary[600]}
            unfilledColor={Colors.border}
            borderWidth={0}
            height={8}
            width={null}
          />
        </View>
      </AppHeader>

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
            icon={<ChevronRight size={IconSize.md} color={Colors.text.inverse} />}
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
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    ...Typography.bodySmall,
    color: Colors.neutral[600],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing['2xl'],
    paddingBottom: Spacing['4xl'],
  },
  bottomContainer: {
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  infoCard: {
    backgroundColor: Colors.primary[50],
    borderWidth: 2,
    borderColor: Colors.primary[200],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  infoText: {
    ...Typography.bodySmall,
    color: Colors.primary[800],
    textAlign: 'center',
  },
});

export default TestSelectionScreen;
