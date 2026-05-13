import { useMemo } from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppText from '@/components/ui/AppText';
import { AlertCircle, TrendingDown, PenTool, Mic, Activity } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useGroup } from '@/hooks/useTests';
import { useActiveGroupStore } from '@/store/activeGroupStore';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing } from '@/constants/Spacing';
import type { TestSession, MLStatus } from '@/types/api';

type RiskLevel = 'Low' | 'Medium' | 'High';

const toPercent = (score: number | null | undefined): number | null =>
  score != null ? Math.round((1 - score) * 100) : null;

const getRiskFromScore = (score: number): RiskLevel => {
  if (score >= 85) return 'Low';
  if (score >= 70) return 'Medium';
  return 'High';
};

const getRiskDescription = (risk: RiskLevel) => {
  switch (risk) {
    case 'Low':
      return "Based on your test results, you show minimal indicators of Parkinson's Disease symptoms.";
    case 'Medium':
      return 'Some indicators suggest mild symptoms. Consider consulting a healthcare professional.';
    case 'High':
      return 'Multiple indicators detected. We recommend consulting a healthcare professional promptly.';
  }
};

const getTestByType = (tests: TestSession[], type: TestSession['test_type']) =>
  tests.find((t) => t.test_type === type) ?? null;

function TestScoreCard({
  icon,
  iconBg,
  title,
  subtitle,
  score,
  scoreLabel,
  status,
  ml_status,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  score: number | null;
  scoreLabel: string;
  status: string | null;
  ml_status: MLStatus;
}) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        testCard: {
          backgroundColor: Colors.surface,
          borderWidth: 2,
          borderColor: Colors.border,
          borderRadius: 16,
          padding: Spacing.lg,
        },
        testCardHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: Spacing.md,
        },
        testIconContainer: {
          width: 48,
          height: 48,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: Spacing.md,
        },
        testInfoContainer: {
          flex: 1,
        },
        testTitle: {
          ...Typography.label,
          marginBottom: 2,
        },
        testSubtitle: {
          ...Typography.bodySmall,
        },
        testBadge: {
          paddingHorizontal: Spacing.sm,
          paddingVertical: Spacing.xs,
          borderRadius: 12,
        },
        inProgressBadge: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
        },
        inProgressSpinner: {
          width: 10,
          height: 10,
        },
        testBadgeText: {
          ...Typography.caption,
          fontWeight: '600',
        },
        progressBarContainer: {
          marginTop: Spacing.sm,
        },
        progressBar: {
          height: 8,
          backgroundColor: Colors.border,
          borderRadius: 4,
          overflow: 'hidden',
          marginBottom: Spacing.xs,
        },
        progressBarFill: {
          height: '100%',
          backgroundColor: Colors.green[500],
        },
        processingBarFill: {
          backgroundColor: Colors.primary[500],
        },
        failedBarFill: {
          backgroundColor: Colors.red[500],
        },
        progressLabel: {
          ...Typography.caption,
          textAlign: 'left',
        },
      }),
    [Colors, Typography]
  );

  const isCompleted = status === 'completed';
  const isInProgress = status === 'in_progress' || status === 'pending';
  const isMLProcessing = ml_status === 'processing';
  const isMLFailed = ml_status === 'failed';

  const badgeText = isCompleted
    ? isMLProcessing
      ? 'Analyzing...'
      : isMLFailed
        ? 'Analysis Failed'
        : score != null && score >= 70
          ? 'Normal'
          : 'Flagged'
    : isInProgress
      ? 'In Progress'
      : 'Not Done';

  const badgeColor =
    isCompleted && isMLProcessing
      ? Colors.primary[700]
      : isCompleted && isMLFailed
        ? Colors.red[700]
        : isCompleted && score != null && score >= 70
          ? Colors.green[800]
          : isCompleted
            ? Colors.red[700]
            : Colors.neutral[600];

  const badgeBg =
    isCompleted && isMLProcessing
      ? Colors.primary[100]
      : isCompleted && isMLFailed
        ? Colors.red[100]
        : isCompleted && score != null && score >= 70
          ? Colors.green[100]
          : isCompleted
            ? Colors.red[100]
            : Colors.neutral[100];

  return (
    <View style={styles.testCard}>
      <View style={styles.testCardHeader}>
        <View style={[styles.testIconContainer, { backgroundColor: iconBg }]}>{icon}</View>
        <View style={styles.testInfoContainer}>
          <AppText style={styles.testTitle}>{title}</AppText>
          <AppText style={styles.testSubtitle}>{subtitle}</AppText>
        </View>
        <View
          style={[
            styles.testBadge,
            { backgroundColor: badgeBg },
            (isInProgress || isMLProcessing) && styles.inProgressBadge,
          ]}>
          {(isInProgress || isMLProcessing) && (
            <ActivityIndicator
              size={10}
              color={Colors.primary[500]}
              style={styles.inProgressSpinner}
            />
          )}
          <AppText style={[styles.testBadgeText, { color: badgeColor }]}>{badgeText}</AppText>
        </View>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.max(0, score ?? 0)}%` },
              isMLProcessing && styles.processingBarFill,
              isMLFailed && styles.failedBarFill,
            ]}
          />
        </View>
        <AppText style={styles.progressLabel}>
          {isMLProcessing
            ? 'ML Analysis in progress...'
            : isMLFailed
              ? 'ML Analysis failed'
              : `${scoreLabel}: ${score != null ? `${score}%` : 'N/A'}`}
        </AppText>
      </View>
    </View>
  );
}

export default function ResultsScreen() {
  const { groupId: paramGroupId, source } = useLocalSearchParams<{
    groupId?: string;
    source?: string;
  }>();
  const activeGroupId = useActiveGroupStore((state) => state.groupId);
  const resolvedGroupId = paramGroupId ? Number(paramGroupId) : activeGroupId;
  const { data: group, isLoading, isRefetching, error, refetch } = useGroup(resolvedGroupId, 5000);
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const scheme = useColorScheme();
  const riskColors = useMemo(
    () => ({
      Low: scheme === 'dark' ? '#065F46' : Colors.green[600],
      Medium: scheme === 'dark' ? '#78350F' : Colors.yellow[500],
      High: scheme === 'dark' ? '#7F1D1D' : Colors.red[600],
      unknown: scheme === 'dark' ? '#475569' : Colors.neutral[500],
    }),
    [scheme, Colors]
  );

  const tests = group?.tests ?? [];
  const drawingTest = useMemo(() => getTestByType(tests, 'drawing'), [tests]);
  const voiceTest = useMemo(() => getTestByType(tests, 'voice'), [tests]);
  const tremorTest = useMemo(() => getTestByType(tests, 'tremor'), [tests]);

  const drawingScore = toPercent(drawingTest?.ml_score);
  const voiceScore = toPercent(voiceTest?.ml_score);
  const tremorScore = toPercent(tremorTest?.ml_score);

  const overallScore = useMemo(() => {
    if (group?.overall_score != null) return toPercent(group.overall_score);
    const scores = [drawingScore, voiceScore, tremorScore].filter((s): s is number => s != null);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [group?.overall_score, drawingScore, voiceScore, tremorScore]);

  const risk = overallScore != null ? getRiskFromScore(overallScore) : null;

  const displayDate = group?.completed_at ?? group?.created_at;
  const dateString = displayDate
    ? new Date(displayDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        stateContainer: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: Spacing['2xl'],
        },
        stateContainerWithPadding: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: Spacing['2xl'],
        },
        stateText: {
          ...Typography.body,
          marginTop: Spacing.lg,
          color: Colors.text.secondary,
        },
        errorTitle: {
          ...Typography.h3,
          marginTop: Spacing.lg,
          textAlign: 'center',
        },
        errorSubtitle: {
          ...Typography.body,
          marginTop: Spacing.sm,
          textAlign: 'center',
          color: Colors.text.secondary,
        },
        retryButton: {
          marginTop: Spacing['2xl'],
        },
        content: {
          flex: 1,
          paddingHorizontal: Spacing['2xl'],
          paddingVertical: Spacing.lg,
        },
        riskCard: {
          borderRadius: 24,
          padding: Spacing['2xl'],
          marginBottom: Spacing['2xl'],
        },
        riskCardContent: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: Spacing.lg,
        },
        riskTextContainer: {
          flex: 1,
        },
        riskSubtitle: {
          ...Typography.bodySmall,
          color: 'rgba(255, 255, 255, 0.8)',
          marginBottom: Spacing.xs,
        },
        riskTitle: {
          ...Typography.h2,
          color: '#FFFFFF',
        },
        riskScore: {
          ...Typography.bodySmall,
          color: 'rgba(255, 255, 255, 0.75)',
          marginTop: 4,
        },
        riskIconContainer: {
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          alignItems: 'center',
          justifyContent: 'center',
        },
        riskDescription: {
          ...Typography.bodySmall,
          color: 'rgba(255, 255, 255, 0.9)',
        },
        testSummaryContainer: {
          gap: Spacing.md,
          marginBottom: Spacing['2xl'],
        },
        disclaimerCard: {
          backgroundColor: Colors.yellow[50],
          borderWidth: 2,
          borderColor: Colors.yellow[200],
          borderRadius: 16,
          padding: Spacing.lg,
          marginBottom: Spacing.lg,
        },
        disclaimerContent: {
          flexDirection: 'row',
          gap: Spacing.md,
        },
        disclaimerIcon: {
          flexShrink: 0,
        },
        disclaimerTextContainer: {
          flex: 1,
        },
        disclaimerTitle: {
          ...Typography.label,
          color: Colors.yellow[800],
          marginBottom: Spacing.xs,
        },
        disclaimerText: {
          ...Typography.bodySmall,
          color: Colors.yellow[900],
        },
        footer: {
          paddingHorizontal: Spacing['2xl'],
          paddingVertical: Spacing.lg,
          borderTopWidth: 1,
          borderTopColor: Colors.border,
        },
        newTestButtonText: {
          ...Typography.button,
          color: Colors.surface,
        },
      }),
    [Colors, Typography]
  );

  const handleBack = () => {
    if (source === 'history') {
      router.back();
    } else {
      router.replace('/(app)/test-selection');
    }
  };
  const handleNewTest = () => router.push('/(app)/test-selection');

  if (isLoading && !group) {
    return (
      <Container>
        <AppHeader title="Your Results" onBack={handleBack} />
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <AppText style={styles.stateText}>Loading results...</AppText>
        </View>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <AppHeader title="Your Results" onBack={handleBack} />
        <View style={styles.stateContainerWithPadding}>
          <AlertCircle size={48} color={Colors.red[500]} />
          <AppText style={styles.errorTitle}>Something went wrong</AppText>
          <AppText style={styles.errorSubtitle}>Unable to load results. Please try again.</AppText>
          <Button onPress={() => refetch()} style={styles.retryButton}>
            <AppText>Retry</AppText>
          </Button>
        </View>
      </Container>
    );
  }

  if (!resolvedGroupId) {
    return (
      <Container>
        <AppHeader title="Your Results" onBack={handleBack} />
        <View style={styles.stateContainerWithPadding}>
          <AlertCircle size={48} color={Colors.text.tertiary} />
          <AppText style={styles.errorTitle}>No results yet</AppText>
          <AppText style={styles.errorSubtitle}>
            Complete your first test to see your analysis and risk assessment.
          </AppText>
          <Button onPress={handleNewTest} style={styles.retryButton}>
            <AppText>Take a Test</AppText>
          </Button>
        </View>
      </Container>
    );
  }

  if (!group) {
    return (
      <Container>
        <AppHeader title="Your Results" onBack={handleBack} />
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <AppText style={styles.stateText}>Loading results...</AppText>
        </View>
      </Container>
    );
  }

  const completedCount = tests.filter((t) => t.status === 'completed').length;
  const isPartial = completedCount < 3;

  const riskColor =
    risk == null
      ? riskColors.unknown
      : risk === 'Low'
        ? riskColors.Low
        : risk === 'Medium'
          ? riskColors.Medium
          : riskColors.High;

  return (
    <Container>
      <AppHeader
        title="Your Results"
        subtitle={isPartial ? `${completedCount}/3 tests completed` : dateString}
        onBack={handleBack}
      />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary[500]}
            colors={[Colors.primary[500]]}
          />
        }>
        <View style={[styles.riskCard, { backgroundColor: riskColor }]}>
          <View style={styles.riskCardContent}>
            <View style={styles.riskTextContainer}>
              <AppText style={styles.riskSubtitle}>Overall Assessment</AppText>
              <AppText style={styles.riskTitle}>
                {risk != null ? `${risk} Risk` : 'In Progress'}
              </AppText>
              {overallScore != null && (
                <AppText style={styles.riskScore}>{overallScore}% overall score</AppText>
              )}
            </View>
            <View style={styles.riskIconContainer}>
              <TrendingDown size={32} color="#FFFFFF" />
            </View>
          </View>
          <AppText style={styles.riskDescription}>
            {risk != null
              ? getRiskDescription(risk)
              : 'Complete all three tests to receive your full assessment.'}
          </AppText>
        </View>

        <View style={styles.testSummaryContainer}>
          <TestScoreCard
            icon={<PenTool size={24} color={Colors.purple[600]} />}
            iconBg={Colors.purple[100]}
            title="Spiral Drawing"
            subtitle="Pattern analysis"
            score={drawingScore}
            scoreLabel="Consistency Score"
            status={drawingTest?.status ?? null}
            ml_status={drawingTest?.ml_status ?? null}
          />
          <TestScoreCard
            icon={<Mic size={24} color={Colors.primary[500]} />}
            iconBg={Colors.primary[100]}
            title="Voice Analysis"
            subtitle="Vocal pattern assessment"
            score={voiceScore}
            scoreLabel="Clarity Score"
            status={voiceTest?.status ?? null}
            ml_status={voiceTest?.ml_status ?? null}
          />
          <TestScoreCard
            icon={<Activity size={24} color={Colors.orange[500]} />}
            iconBg={Colors.orange[100]}
            title="Tremor Test"
            subtitle="Motion stability analysis"
            score={tremorScore}
            scoreLabel="Stability Score"
            status={tremorTest?.status ?? null}
            ml_status={tremorTest?.ml_status ?? null}
          />
        </View>

        <View style={styles.disclaimerCard}>
          <View style={styles.disclaimerContent}>
            <AlertCircle size={20} color={Colors.yellow[700]} style={styles.disclaimerIcon} />
            <View style={styles.disclaimerTextContainer}>
              <AppText style={styles.disclaimerTitle}>Medical Disclaimer</AppText>
              <AppText style={styles.disclaimerText}>
                This is a screening tool only and does not constitute a medical diagnosis. Please
                consult with a qualified healthcare professional for proper evaluation.
              </AppText>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button onPress={handleNewTest} variant="primary">
          <AppText style={styles.newTestButtonText}>Take New Test</AppText>
        </Button>
      </View>
    </Container>
  );
}
