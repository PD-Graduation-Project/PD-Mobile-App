import { useMemo } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, ChevronRight, Mic, Pencil } from 'lucide-react-native';
import { AppHeader } from '../ui/AppHeader';
import TestCard from '../ui/TestCard';
import * as Progress from 'react-native-progress';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import AppText from '@/components/ui/AppText';
import { useTestsStore } from '@/store/testsStore';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing } from '@/constants/Spacing';
import type { TestStatus as BackendTestStatus } from '@/types/api';

interface TestSelectionProps {
  onBack: () => void;
  onStartTest: (testId: string) => void;
  onViewResults: () => void;
  backendStatuses?: Record<string, BackendTestStatus | null>;
  onRetry?: (testId: string) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const TestSelectionScreen = ({
  onBack,
  onStartTest,
  onViewResults,
  backendStatuses = {},
  onRetry,
  onRefresh,
  isRefreshing = false,
}: TestSelectionProps) => {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const insets = useSafeAreaInsets();

  const tests = useTestsStore((state) => state.tests);
  const completedCount = Object.values(tests).filter((t) => t.status === 'completed').length;
  const totalCount = Object.keys(tests).length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const allTestsCompleted = completedCount === totalCount;
  const anyTestStarted = Object.values(tests).some((t) => t.status !== 'not-started');

  const testDefinitions = [
    {
      id: 'spiral-test',
      icon: Pencil,
      title: 'Spiral Drawing Test',
      description: 'Draw a spiral and wave on paper, then photograph it for analysis',
      color: 'purple' as const,
    },
    {
      id: 'speech-test',
      icon: Mic,
      title: 'Voice Analysis Test',
      description: 'Record your voice reading a passage for vocal pattern analysis',
      color: 'blue' as const,
    },
    {
      id: 'tremor-test',
      icon: Activity,
      title: 'Tremor Measurement',
      description: "Measure hand tremors using your device's motion sensors",
      color: 'orange' as const,
    },
  ];

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.surface,
    },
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
      paddingTop: Spacing.lg,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
      backgroundColor: Colors.surface,
      zIndex: 100,
    },
    viewResultsText: {
      color: Colors.white,
    },
  }), [Colors, Typography]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title="Test Selection"
        subtitle="Complete all three tests for comprehensive analysis"
        onBack={onBack}>
        <View>
          <View style={styles.progressHeader}>
            <AppText style={styles.progressLabel}>Progress</AppText>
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary[500]}
            colors={[Colors.primary[500]]}
          />
        }>
        {testDefinitions.map((testDef) => (
          <TestCard
            key={testDef.id}
            icon={testDef.icon}
            title={testDef.title}
            description={testDef.description}
            status={tests[testDef.id]?.status || 'not-started'}
            backendStatus={backendStatuses[testDef.id] ?? undefined}
            color={testDef.color}
            onPress={() => onStartTest(testDef.id)}
            onRetry={onRetry ? () => onRetry(testDef.id) : undefined}
          />
        ))}
      </ScrollView>

      <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <Button
          variant={allTestsCompleted ? 'success' : 'outline'}
          size="lg"
          onPress={onViewResults}
          icon={ChevronRight}
          iconPosition="right"
          disabled={!anyTestStarted}
          textStyle={styles.viewResultsText}>
          View Results
        </Button>
      </View>
    </SafeAreaView>
  );
};

export default TestSelectionScreen;
