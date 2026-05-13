import { useMemo } from 'react';
import {
  View,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';

import { router } from 'expo-router';
import { TrendingDown, Calendar, ChevronRight, AlertCircle } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useGroups } from '@/hooks/useTests';
import { useUser } from '@/hooks/useUser';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing } from '@/constants/Spacing';
import type { TestGroup } from '@/types/api';

type RiskLevel = 'Low' | 'Medium' | 'High';

const getRiskFromScore = (score: number): RiskLevel => {
  if (score >= 85) return 'Low';
  if (score >= 70) return 'Medium';
  return 'High';
};

const getDisplayDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

const groupScore = (group: TestGroup): number | null => {
  if (group.overall_score != null && !isNaN(group.overall_score)) {
    return Math.round((1 - group.overall_score) * 100);
  }
  const scores = group.tests
    .map((t) => t.ml_score)
    .filter((s): s is number => s != null && !isNaN(s));
  if (scores.length === 0) return null;
  const avgPdProb = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round((1 - avgPdProb) * 100);
};

const calculateTrend = (groups: TestGroup[]) => {
  const scored = groups
    .map((g) => ({ score: groupScore(g), date: g.completed_at ?? g.created_at }))
    .filter((g): g is { score: number; date: string } => g.score != null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (scored.length < 2) {
    return { status: 'Stable', description: 'Complete more tests to track trends' };
  }

  const diff = scored[0].score - scored[1].score;
  if (diff >= 5) {
    return {
      status: 'Improving',
      description: 'Your latest scores improved compared with your previous session.',
    };
  }
  if (diff <= -5) {
    return {
      status: 'Declining',
      description: 'Your latest scores declined compared with your previous session.',
    };
  }
  return {
    status: 'Stable',
    description: 'Your scores have remained consistent between recent sessions.',
  };
};

export default function HistoryScreen() {
  const { data: groupsData, isLoading, isRefetching, error, refetch } = useGroups({ per_page: 50 });
  useUser();
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const scheme = useColorScheme();
  const trendColors = useMemo(
    () =>
      scheme === 'dark'
        ? { card: '#1C3461', text: '#93C5FD', title: '#FFFFFF' }
        : { card: Colors.primary[600], text: Colors.primary[100], title: Colors.surface },
    [scheme, Colors]
  );

  const getRiskColor = (risk: RiskLevel) => {
    if (risk === 'Low') return Colors.risk.low;
    if (risk === 'Medium') return Colors.risk.medium;
    return Colors.risk.high;
  };

  const allGroups: TestGroup[] = useMemo(
    () =>
      (groupsData?.data?.groups ?? [])
        .slice()
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [groupsData]
  );

  const trend = useMemo(() => calculateTrend(allGroups), [allGroups]);

  const handleBack = () => router.back();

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
        },
        retryButton: {
          marginTop: Spacing['2xl'],
        },
        content: {
          flex: 1,
          paddingHorizontal: Spacing['2xl'],
          paddingVertical: Spacing.lg,
        },
        trendCard: {
          backgroundColor: trendColors.card,
          borderRadius: 16,
          padding: Spacing['2xl'],
          marginBottom: Spacing['2xl'],
        },
        trendCardContent: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: Spacing.md,
        },
        trendTextContainer: {
          flex: 1,
        },
        trendSubtitle: {
          ...Typography.bodySmall,
          color: trendColors.text,
          marginBottom: Spacing.xs,
        },
        trendTitle: {
          ...Typography.h2,
          color: trendColors.title,
        },
        trendIconContainer: {
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          alignItems: 'center',
          justifyContent: 'center',
        },
        trendDescription: {
          ...Typography.bodySmall,
          color: trendColors.text,
        },
        historyListContainer: {
          marginBottom: Spacing['2xl'],
        },
        historyTitle: {
          ...Typography.h4,
          marginBottom: Spacing.md,
        },
        testItem: {
          backgroundColor: Colors.surface,
          borderWidth: 2,
          borderColor: Colors.border,
          borderRadius: 16,
          marginBottom: Spacing.md,
        },
        testItemContent: {
          flexDirection: 'row',
          alignItems: 'center',
          padding: Spacing.lg,
        },
        testIconContainer: {
          width: 48,
          height: 48,
          backgroundColor: Colors.primary[100],
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: Spacing.md,
        },
        testInfoContainer: {
          flex: 1,
        },
        testDate: {
          ...Typography.label,
          marginBottom: Spacing.xs,
        },
        testDetailsRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: Spacing.sm,
        },
        riskBadge: {
          paddingHorizontal: Spacing.sm,
          paddingVertical: Spacing.xs,
          borderRadius: 12,
        },
        inProgressBadge: {
          backgroundColor: Colors.neutral[100],
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
        },
        inProgressSpinner: {
          width: 10,
          height: 10,
        },
        riskText: {
          ...Typography.caption,
          fontWeight: '600',
          flexShrink: 0,
        },
        scoreText: {
          ...Typography.bodySmall,
          flexShrink: 0,
        },
      }),
    [Colors, Typography, trendColors]
  );

  if (isLoading) {
    return (
      <Container>
        <AppHeader
          title="Test History"
          subtitle="Track your progress over time"
          onBack={handleBack}
        />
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
        <AppHeader
          title="Test History"
          subtitle="Track your progress over time"
          onBack={handleBack}
        />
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

  if (allGroups.length === 0) {
    return (
      <Container>
        <AppHeader
          title="Test History"
          subtitle="Track your progress over time"
          onBack={handleBack}
        />
        <View style={styles.stateContainerWithPadding}>
          <Calendar size={48} color={Colors.text.tertiary} />
          <AppText style={styles.errorTitle}>No Test History</AppText>
          <AppText style={styles.errorSubtitle}>
            No test history yet. Complete your first test to see results here.
          </AppText>
        </View>
      </Container>
    );
  }

  return (
    <Container>
      <AppHeader
        title="Test History"
        subtitle="Track your progress over time"
        onBack={handleBack}
      />

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary[500]}
            colors={[Colors.primary[500]]}
          />
        }>
        <View style={styles.trendCard}>
          <View style={styles.trendCardContent}>
            <View style={styles.trendTextContainer}>
              <AppText style={styles.trendSubtitle}>Overall Trend</AppText>
              <AppText style={styles.trendTitle}>{trend.status}</AppText>
            </View>
            <View style={styles.trendIconContainer}>
              <TrendingDown size={28} color={trendColors.title} />
            </View>
          </View>
          <AppText style={styles.trendDescription}>{trend.description}</AppText>
        </View>

        <View style={styles.historyListContainer}>
          <AppText style={styles.historyTitle}>Previous Tests</AppText>

          {allGroups.map((group) => {
            const score = groupScore(group);
            const risk = score != null ? getRiskFromScore(score) : null;
            const riskColors = risk != null ? getRiskColor(risk) : null;
            const dateLabel = getDisplayDate(group.completed_at ?? group.created_at);
            const completedCount = group.tests.filter((t) => t.status === 'completed').length;
            const isMLProcessing = group.ml_status === 'processing';
            const isMLFailed = group.ml_status === 'failed';
            const statusLabel =
              group.status === 'completed'
                ? isMLProcessing
                  ? 'ML analyzing...'
                  : isMLFailed
                    ? 'ML failed'
                    : `${completedCount}/3 tests`
                : `${completedCount}/3 in progress`;

            return (
              <TouchableOpacity
                key={group.id}
                style={styles.testItem}
                onPress={() =>
                  router.push({
                    pathname: '/results',
                    params: { groupId: String(group.id), source: 'history' },
                  })
                }
                activeOpacity={0.7}>
                <View style={styles.testItemContent}>
                  <View style={styles.testIconContainer}>
                    <Calendar size={24} color={Colors.primary[500]} />
                  </View>
                  <View style={styles.testInfoContainer}>
                    <AppText style={styles.testDate}>{dateLabel}</AppText>
                    <View style={styles.testDetailsRow}>
                      {riskColors != null && risk != null ? (
                        <View
                          style={[styles.riskBadge, { backgroundColor: riskColors.background }]}>
                          <AppText style={[styles.riskText, { color: riskColors.text }]}>
                            {risk} Risk
                          </AppText>
                        </View>
                      ) : group.status === 'completed' && isMLProcessing ? (
                        <View style={[styles.riskBadge, { backgroundColor: Colors.primary[100] }]}>
                          <ActivityIndicator
                            size={10}
                            color={Colors.primary[500]}
                            style={styles.inProgressSpinner}
                          />
                          <AppText style={[styles.riskText, { color: Colors.primary[700] }]}>
                            Analyzing
                          </AppText>
                        </View>
                      ) : group.status === 'completed' && isMLFailed ? (
                        <View style={[styles.riskBadge, { backgroundColor: Colors.red[100] }]}>
                          <AppText style={[styles.riskText, { color: Colors.red[700] }]}>
                            Failed
                          </AppText>
                        </View>
                      ) : (
                        <View style={[styles.riskBadge, styles.inProgressBadge]}>
                          <ActivityIndicator
                            size={10}
                            color={Colors.primary[500]}
                            style={styles.inProgressSpinner}
                          />
                          <AppText style={[styles.riskText, { color: Colors.neutral[600] }]}>
                            In Progress
                          </AppText>
                        </View>
                      )}
                      <AppText style={styles.scoreText}>
                        {score != null ? `Score: ${score}%` : statusLabel}
                      </AppText>
                    </View>
                  </View>
                  <ChevronRight size={20} color={Colors.text.tertiary} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </Container>
  );
}
