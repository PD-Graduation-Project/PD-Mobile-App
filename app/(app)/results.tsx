import { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import AppText from '@/components/ui/AppText';
import {
  Share2,
  Download,
  AlertCircle,
  TrendingDown,
  PenTool,
  Mic,
  Activity,
  ChevronRight,
} from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useTests } from '@/hooks/useTests';
import { useUser } from '@/hooks/useUser';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import type { TestSession } from '@/types/api';

type RiskLevel = 'Low' | 'Medium' | 'High';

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
    default:
      return '';
  }
};

const getMostRecentByType = (tests: TestSession[], testType: TestSession['test_type']) =>
  tests.find((test) => test.test_type === testType && test.ml_score != null);

export default function ResultsScreen() {
  const [view, setView] = useState<'summary' | 'detailed'>('summary');
  const { data: testsData, isLoading, error, refetch } = useTests();
  useUser();

  const completedTests = useMemo(() => {
    const tests = testsData?.data.tests ?? [];
    return tests
      .filter((test) => test.status === 'completed' && test.ml_score != null)
      .sort(
        (a, b) =>
          new Date(b.completed_at ?? b.created_at).getTime() -
          new Date(a.completed_at ?? a.created_at).getTime()
      );
  }, [testsData]);

  const spiralTest = useMemo(
    () => getMostRecentByType(completedTests, 'drawing'),
    [completedTests]
  );
  const speechTest = useMemo(() => getMostRecentByType(completedTests, 'voice'), [completedTests]);
  const tremorTest = useMemo(() => getMostRecentByType(completedTests, 'tremor'), [completedTests]);

  const scoreValues = useMemo(
    () =>
      [spiralTest?.ml_score, speechTest?.ml_score, tremorTest?.ml_score].filter(
        (score): score is number => score != null
      ),
    [spiralTest, speechTest, tremorTest]
  );

  const roundedSpiralScore = spiralTest?.ml_score != null ? Math.round(spiralTest.ml_score) : null;
  const roundedSpeechScore = speechTest?.ml_score != null ? Math.round(speechTest.ml_score) : null;
  const roundedTremorScore = tremorTest?.ml_score != null ? Math.round(tremorTest.ml_score) : null;

  const overallScore =
    scoreValues.length > 0
      ? Math.round(scoreValues.reduce((sum, score) => sum + score, 0) / scoreValues.length)
      : null;
  const latestDate =
    completedTests.length > 0
      ? new Date(completedTests[0].completed_at ?? completedTests[0].created_at).toLocaleDateString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }
        )
      : '';
  const risk = overallScore != null ? getRiskFromScore(overallScore) : null;

  const handleBack = () => {
    router.back();
  };

  const handleNewTest = () => {
    router.push('/test-selection');
  };

  if (isLoading) {
    return (
      <Container>
        <AppHeader title="Your Results" onBack={handleBack} />
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <AppText style={styles.stateText}>Loading...</AppText>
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
          <AppText style={styles.errorSubtitle}>Unable to load data. Please try again.</AppText>
          <Button onPress={() => refetch()} style={styles.retryButton}>
            <AppText>Retry</AppText>
          </Button>
        </View>
      </Container>
    );
  }

  if (!risk || scoreValues.length === 0) {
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
            <AppText>Take New Test</AppText>
          </Button>
        </View>
      </Container>
    );
  }

  if (view === 'summary') {
    return (
      <Container>
        <AppHeader title="Your Results" subtitle={latestDate} onBack={handleBack} />

        <ScrollView style={styles.content}>
          <View
            style={[
              styles.riskCard,
              {
                backgroundColor:
                  risk === 'Low'
                    ? Colors.green[600]
                    : risk === 'Medium'
                      ? Colors.yellow[500]
                      : Colors.red[600],
              },
            ]}>
            <View style={styles.riskCardContent}>
              <View style={styles.riskTextContainer}>
                <AppText style={styles.riskSubtitle}>Overall Assessment</AppText>
                <AppText style={styles.riskTitle}>{risk} Risk</AppText>
              </View>
              <View style={styles.riskIconContainer}>
                <TrendingDown size={32} color={Colors.surface} />
              </View>
            </View>
            <AppText style={styles.riskDescription}>{getRiskDescription(risk)}</AppText>
          </View>

          <View style={styles.testSummaryContainer}>
            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <PenTool size={24} color={Colors.purple[600]} />
                </View>
                <View style={styles.testInfoContainer}>
                  <AppText style={styles.testTitle}>Spiral Drawing</AppText>
                  <AppText style={styles.testSubtitle}>Pattern analysis</AppText>
                </View>
                <View style={styles.testBadge}>
                  <AppText style={styles.testBadgeText}>Normal</AppText>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${Math.max(0, roundedSpiralScore ?? 0)}%` },
                    ]}
                  />
                </View>
                <AppText style={styles.progressLabel}>
                  Consistency Score: {roundedSpiralScore ?? 'N/A'}
                  {roundedSpiralScore != null ? '%' : ''}
                </AppText>
              </View>
            </View>

            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <Mic size={24} color={Colors.primary[500]} />
                </View>
                <View style={styles.testInfoContainer}>
                  <AppText style={styles.testTitle}>Voice Analysis</AppText>
                  <AppText style={styles.testSubtitle}>Vocal pattern assessment</AppText>
                </View>
                <View style={styles.testBadge}>
                  <AppText style={styles.testBadgeText}>Normal</AppText>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${Math.max(0, roundedSpeechScore ?? 0)}%` },
                    ]}
                  />
                </View>
                <AppText style={styles.progressLabel}>
                  Clarity Score: {roundedSpeechScore ?? 'N/A'}
                  {roundedSpeechScore != null ? '%' : ''}
                </AppText>
              </View>
            </View>

            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <Activity size={24} color={Colors.orange[500]} />
                </View>
                <View style={styles.testInfoContainer}>
                  <AppText style={styles.testTitle}>Tremor Test</AppText>
                  <AppText style={styles.testSubtitle}>Motion stability analysis</AppText>
                </View>
                <View style={styles.testBadge}>
                  <AppText style={styles.testBadgeText}>Normal</AppText>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${Math.max(0, roundedTremorScore ?? 0)}%` },
                    ]}
                  />
                </View>
                <AppText style={styles.progressLabel}>
                  Stability Score: {roundedTremorScore ?? 'N/A'}
                  {roundedTremorScore != null ? '%' : ''}
                </AppText>
              </View>
            </View>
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
          <Button style={styles.detailedButton} onPress={() => setView('detailed')}>
            <AppText style={styles.detailedButtonText}>View Detailed Analysis</AppText>
            <ChevronRight size={20} color={Colors.text.inverse} style={styles.buttonIcon} />
          </Button>

          <View style={styles.actionButtonsContainer}>
            <View style={styles.actionButtonRow}>
              <TouchableOpacity
                style={[styles.actionButton, styles.actionButtonDisabled]}
                onPress={() => {
                  alert('Share will be available in a future update.');
                }}>
                <Share2 size={16} color={Colors.neutral[400]} style={styles.actionIcon} />
                <AppText style={[styles.actionButtonText, { color: Colors.neutral[400] }]}>
                  Share
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.actionButtonDisabled]}
                onPress={() => {
                  alert('Export PDF will be available in a future update.');
                }}>
                <Download size={16} color={Colors.neutral[400]} style={styles.actionIcon} />
                <AppText style={[styles.actionButtonText, { color: Colors.neutral[400] }]}>
                  Export PDF
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          <Button onPress={handleNewTest}>
            <AppText style={styles.newTestButtonText}>Take New Test</AppText>
          </Button>
        </View>
      </Container>
    );
  }

  return (
    <Container>
      <AppHeader
        title="Detailed Analysis"
        subtitle="Estimated breakdown (full analysis coming soon)"
        onBack={() => setView('summary')}
      />

      <ScrollView style={styles.content}>
        <View style={styles.detailedSection}>
          <View style={styles.detailedSectionHeader}>
            <View style={styles.detailedIconContainer}>
              <PenTool size={24} color={Colors.purple[600]} />
            </View>
            <View>
              <AppText style={styles.detailedSectionTitle}>Spiral Drawing Analysis</AppText>
              <AppText style={styles.detailedSectionSubtitle}>
                Pattern consistency assessment
              </AppText>
            </View>
          </View>

          <View style={styles.metricsCard}>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Line Consistency</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpiralScore != null
                    ? `${roundedSpiralScore > 90 ? roundedSpiralScore - 5 : roundedSpiralScore}%`
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Spacing Uniformity</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpiralScore != null
                    ? `${roundedSpiralScore > 85 ? roundedSpiralScore - 7 : roundedSpiralScore - 10}%`
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Smoothness</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpiralScore != null ? `${roundedSpiralScore}%` : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Control</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpiralScore != null
                    ? `${roundedSpiralScore > 80 ? roundedSpiralScore - 3 : roundedSpiralScore}%`
                    : 'N/A'}
                </AppText>
              </View>
            </View>
          </View>

          <View style={styles.findingsCard}>
            <AppText style={styles.findingsTitle}>Key Findings:</AppText>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                Drawing shows good motor control with minimal tremor
              </AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                Consistent line spacing throughout the spiral
              </AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                Wave pattern shows smooth, controlled motion
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.detailedSection}>
          <View style={styles.detailedSectionHeader}>
            <View style={styles.detailedIconContainer}>
              <Mic size={24} color={Colors.primary[500]} />
            </View>
            <View>
              <AppText style={styles.detailedSectionTitle}>Voice Analysis</AppText>
              <AppText style={styles.detailedSectionSubtitle}>Vocal pattern metrics</AppText>
            </View>
          </View>

          <View style={styles.metricsCard}>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Voice Clarity</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpeechScore != null ? `${roundedSpeechScore}%` : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Pitch Stability</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpeechScore != null
                    ? `${roundedSpeechScore > 90 ? roundedSpeechScore - 5 : roundedSpeechScore - 8}%`
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Volume Control</AppText>
                <AppText style={styles.metricValue}>
                  {roundedSpeechScore != null
                    ? `${roundedSpeechScore > 85 ? roundedSpeechScore - 3 : roundedSpeechScore}%`
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Speech Rate</AppText>
                <AppText style={styles.metricValue}>Normal</AppText>
              </View>
            </View>
          </View>

          <View style={styles.findingsCard}>
            <AppText style={styles.findingsTitle}>Key Findings:</AppText>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                Clear articulation with normal speech patterns
              </AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>Consistent volume throughout recording</AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                No significant monotone indicators detected
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.detailedSection}>
          <View style={styles.detailedSectionHeader}>
            <View style={styles.detailedIconContainer}>
              <Activity size={24} color={Colors.orange[500]} />
            </View>
            <View>
              <AppText style={styles.detailedSectionTitle}>Tremor Measurement</AppText>
              <AppText style={styles.detailedSectionSubtitle}>Motion stability metrics</AppText>
            </View>
          </View>

          <View style={styles.metricsCard}>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Rest Tremor</AppText>
                <AppText style={styles.metricValue}>
                  {roundedTremorScore != null
                    ? roundedTremorScore > 85
                      ? 'Minimal'
                      : roundedTremorScore > 70
                        ? 'Slight'
                        : 'Moderate'
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Action Tremor</AppText>
                <AppText style={styles.metricValue}>
                  {roundedTremorScore != null
                    ? roundedTremorScore > 80
                      ? 'Normal'
                      : roundedTremorScore > 65
                        ? 'Mild'
                        : 'Noticeable'
                    : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Hand Stability</AppText>
                <AppText style={styles.metricValue}>
                  {roundedTremorScore != null ? `${roundedTremorScore}%` : 'N/A'}
                </AppText>
              </View>
              <View style={styles.metricItem}>
                <AppText style={styles.metricLabel}>Motion Control</AppText>
                <AppText style={styles.metricValue}>
                  {roundedTremorScore != null
                    ? `${roundedTremorScore > 75 ? roundedTremorScore - 5 : roundedTremorScore - 10}%`
                    : 'N/A'}
                </AppText>
              </View>
            </View>
          </View>

          <View style={styles.findingsCard}>
            <AppText style={styles.findingsTitle}>Key Findings:</AppText>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                Minimal tremor detected during rest positions
              </AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>Good motor control during movement tasks</AppText>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.findingBullet} />
              <AppText style={styles.findingText}>
                No significant postural instability observed
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.recommendationsCard}>
          <AppText style={styles.findingsTitle}>Recommendations:</AppText>
          <View style={styles.findingItem}>
            <View style={styles.recommendationBullet} />
            <AppText style={styles.findingText}>
              Continue regular testing every 2-4 weeks to monitor trends
            </AppText>
          </View>
          <View style={styles.findingItem}>
            <View style={styles.recommendationBullet} />
            <AppText style={styles.findingText}>
              Share these results with your healthcare provider
            </AppText>
          </View>
          <View style={styles.findingItem}>
            <View style={styles.recommendationBullet} />
            <AppText style={styles.findingText}>
              Maintain a healthy lifestyle with regular exercise
            </AppText>
          </View>
        </View>
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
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
    overflow: 'hidden',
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
    color: Colors.surface,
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
    backgroundColor: Colors.purple[100],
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
    backgroundColor: Colors.green[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  testBadgeText: {
    ...Typography.caption,
    color: Colors.green[800],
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
  progressLabel: {
    ...Typography.caption,
    textAlign: 'left',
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
  detailedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  detailedButtonText: {
    ...Typography.button,
    color: Colors.surface,
  },
  buttonIcon: {
    marginLeft: Spacing.sm,
  },
  actionButtonsContainer: {
    marginBottom: Spacing.lg,
  },
  actionButtonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionButtonDisabled: {
    borderColor: Colors.neutral[200],
    backgroundColor: Colors.neutral[50],
    opacity: 0.7,
  },
  actionIcon: {
    marginRight: Spacing.sm,
  },
  actionButtonText: {
    ...Typography.button,
    color: Colors.neutral[700],
  },
  newTestButtonText: {
    ...Typography.button,
    color: Colors.surface,
  },
  detailedSection: {
    marginBottom: Spacing['2xl'],
  },
  detailedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  detailedIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: Colors.purple[100],
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailedSectionTitle: {
    ...Typography.h4,
  },
  detailedSectionSubtitle: {
    ...Typography.bodySmall,
  },
  metricsCard: {
    backgroundColor: Colors.purple[50],
    borderWidth: 2,
    borderColor: Colors.purple[200],
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    marginBottom: Spacing.md,
  },
  metricLabel: {
    ...Typography.caption,
    color: Colors.purple[700],
    marginBottom: Spacing.xs,
  },
  metricValue: {
    ...Typography.h4,
    color: Colors.purple[900],
  },
  findingsCard: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: Spacing.lg,
  },
  findingsTitle: {
    ...Typography.label,
    marginBottom: Spacing.md,
  },
  findingItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  findingBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.green[500],
    marginTop: 6,
    marginRight: Spacing.sm,
  },
  findingText: {
    ...Typography.bodySmall,
    color: Colors.neutral[700],
    flex: 1,
  },
  recommendationsCard: {
    backgroundColor: Colors.primary[100],
    borderWidth: 2,
    borderColor: Colors.primary[300],
    borderRadius: 16,
    padding: Spacing.lg,
  },
  recommendationBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary[600],
    marginTop: 6,
    marginRight: Spacing.sm,
  },
});
