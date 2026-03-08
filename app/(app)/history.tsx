import { useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { TrendingDown, Calendar, ChevronRight, AlertCircle } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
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

type HistoryItem = {
  id: string;
  date: string;
  risk: RiskLevel;
  score: number;
  timestamp: number;
};

const getRiskFromScore = (score: number): RiskLevel => {
  if (score >= 85) return 'Low';
  if (score >= 70) return 'Medium';
  return 'High';
};

const getRiskColor = (risk: RiskLevel) => {
  if (risk === 'Low') return Colors.risk.low;
  if (risk === 'Medium') return Colors.risk.medium;
  return Colors.risk.high;
};

const toDateKey = (value: string) => {
  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDisplayDate = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const calculateTrend = (completedTests: TestSession[]) => {
  if (completedTests.length <= 1) {
    return {
      status: 'Stable',
      description: 'Complete more tests to track trends',
    };
  }

  const sorted = [...completedTests].sort(
    (a, b) =>
      new Date(b.completed_at ?? b.created_at).getTime() -
      new Date(a.completed_at ?? a.created_at).getTime()
  );

  const latestTimestamp = new Date(sorted[0].completed_at ?? sorted[0].created_at).getTime();
  const latestDateKey = toDateKey(new Date(latestTimestamp).toISOString());

  const previousDateKey = sorted
    .map((item) => toDateKey(item.completed_at ?? item.created_at))
    .find((key) => key !== latestDateKey);

  if (!previousDateKey) {
    return {
      status: 'Stable',
      description: 'Complete more tests to track trends',
    };
  }

  const latestScores = sorted
    .filter((item) => toDateKey(item.completed_at ?? item.created_at) === latestDateKey)
    .map((item) => item.ml_score)
    .filter((score): score is number => score != null);
  const previousScores = sorted
    .filter((item) => toDateKey(item.completed_at ?? item.created_at) === previousDateKey)
    .map((item) => item.ml_score)
    .filter((score): score is number => score != null);

  if (latestScores.length === 0 || previousScores.length === 0) {
    return {
      status: 'Stable',
      description: 'Complete more tests to track trends',
    };
  }

  const latestAverage = latestScores.reduce((sum, score) => sum + score, 0) / latestScores.length;
  const previousAverage =
    previousScores.reduce((sum, score) => sum + score, 0) / previousScores.length;
  const diff = latestAverage - previousAverage;

  if (diff >= 5) {
    return {
      status: 'Improving',
      description: 'Your latest scores improved compared with your previous completed session.',
    };
  }

  if (diff <= -5) {
    return {
      status: 'Declining',
      description: 'Your latest scores declined compared with your previous completed session.',
    };
  }

  return {
    status: 'Stable',
    description: 'Your scores have remained consistent between recent sessions.',
  };
};

export default function HistoryScreen() {
  const { data: testsData, isLoading, error, refetch } = useTests();
  useUser();

  const completedTests = useMemo(() => {
    const tests = testsData?.data.tests ?? [];
    return tests.filter((test) => test.status === 'completed' && test.ml_score != null);
  }, [testsData]);

  const historyData = useMemo<HistoryItem[]>(() => {
    const groups = new Map<
      string,
      {
        scores: number[];
        latestTimestamp: number;
      }
    >();

    for (const test of completedTests) {
      const isoDate = test.completed_at ?? test.created_at;
      const dateKey = toDateKey(isoDate);
      const timestamp = new Date(isoDate).getTime();
      const score = test.ml_score;

      if (score == null) continue;

      const existing = groups.get(dateKey);
      if (existing) {
        existing.scores.push(score);
        existing.latestTimestamp = Math.max(existing.latestTimestamp, timestamp);
      } else {
        groups.set(dateKey, {
          scores: [score],
          latestTimestamp: timestamp,
        });
      }
    }

    return Array.from(groups.entries())
      .map(([dateKey, group], index) => {
        const average = Math.round(
          group.scores.reduce((sum, score) => sum + score, 0) / group.scores.length
        );
        return {
          id: `${dateKey}-${index}`,
          date: getDisplayDate(dateKey),
          risk: getRiskFromScore(average),
          score: average,
          timestamp: group.latestTimestamp,
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [completedTests]);

  const trend = useMemo(() => calculateTrend(completedTests), [completedTests]);

  const handleBack = () => {
    router.back();
  };

  const handleViewTestDetails = () => {
    router.push('/results');
  };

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

  if (historyData.length === 0) {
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

      <ScrollView style={styles.content}>
        <View style={styles.trendCard}>
          <View style={styles.trendCardContent}>
            <View style={styles.trendTextContainer}>
              <AppText style={styles.trendSubtitle}>Overall Trend</AppText>
              <AppText style={styles.trendTitle}>{trend.status}</AppText>
            </View>
            <View style={styles.trendIconContainer}>
              <TrendingDown size={28} color={Colors.surface} />
            </View>
          </View>
          <AppText style={styles.trendDescription}>{trend.description}</AppText>
        </View>

        <View style={styles.historyListContainer}>
          <AppText style={styles.historyTitle}>Previous Tests</AppText>

          {historyData.map((test) => {
            const riskColors = getRiskColor(test.risk);

            return (
              <TouchableOpacity
                key={test.id}
                style={styles.testItem}
                onPress={handleViewTestDetails}
                activeOpacity={0.7}>
                <View style={styles.testItemContent}>
                  <View style={styles.testIconContainer}>
                    <Calendar size={24} color={Colors.primary[500]} />
                  </View>
                  <View style={styles.testInfoContainer}>
                    <AppText style={styles.testDate}>{test.date}</AppText>
                    <View style={styles.testDetailsRow}>
                      <View style={[styles.riskBadge, { backgroundColor: riskColors.background }]}>
                        <AppText style={[styles.riskText, { color: riskColors.text }]}>
                          {test.risk} Risk
                        </AppText>
                      </View>
                      <AppText style={styles.scoreText}>Score: {test.score}%</AppText>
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
  trendCard: {
    backgroundColor: Colors.primary[600],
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
    color: Colors.primary[100],
    marginBottom: Spacing.xs,
  },
  trendTitle: {
    ...Typography.h2,
    color: Colors.surface,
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
    color: Colors.primary[100],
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
  riskText: {
    ...Typography.caption,
    fontWeight: '600',
    flexShrink: 0,
  },
  scoreText: {
    ...Typography.bodySmall,
    flexShrink: 0,
  },
});
