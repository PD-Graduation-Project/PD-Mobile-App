import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { TrendingDown, Calendar, ChevronRight } from 'lucide-react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Container } from '@/components/ui/Container';
import { useTestsStore } from '@/store/testsStore';
import { Colors } from '@/constants/Colors';

export default function HistoryScreen() {
  const { testHistory } = useTestsStore();
  // Fallback to mock data if no history exists yet
  const historyData =
    testHistory.length > 0
      ? testHistory
      : [
          {
            id: '1',
            date: 'October 22, 2025',
            risk: 'Low',
            score: 88,
            details: { spiral: 85, voice: 92, tremor: 88 },
          },
          {
            id: '2',
            date: 'October 8, 2025',
            risk: 'Low',
            score: 86,
            details: { spiral: 83, voice: 89, tremor: 87 },
          },
          {
            id: '3',
            date: 'September 24, 2025',
            risk: 'Low',
            score: 87,
            details: { spiral: 84, voice: 90, tremor: 86 },
          },
          {
            id: '4',
            date: 'September 10, 2025',
            risk: 'Medium',
            score: 72,
            details: { spiral: 68, voice: 75, tremor: 73 },
          },
        ];

  const handleBack = () => {
    router.back();
  };

  const getRiskColor = (risk: string) => {
    if (risk === 'Low') return Colors.risk.low;
    if (risk === 'Medium') return Colors.risk.medium;
    return Colors.risk.high;
  };

  const handleViewTestDetails = (testId: string) => {
    // In the future, this will navigate to a specific test result screen
    // For now, we'll navigate to the general results screen
    // TODO: Replace with specific test result navigation when API is ready
    router.push('/results');
  };

  const renderTestItem = (
    test: { id: string; date: string; risk: string; score: number; details?: any },
    index: number
  ) => {
    const riskColors = getRiskColor(test.risk);

    return (
      <TouchableOpacity
        key={test.id || index}
        style={styles.testItem}
        onPress={() => handleViewTestDetails(test.id)}>
        <View style={styles.testItemContent}>
          <View style={styles.testIconContainer}>
            <Calendar size={24} color={Colors.primary[500]} />
          </View>
          <View style={styles.testInfoContainer}>
            <Text style={styles.testDate}>{test.date}</Text>
            <View style={styles.testDetailsRow}>
              <View style={[styles.riskBadge, { backgroundColor: riskColors.background }]}>
                <Text style={[styles.riskText, { color: riskColors.text }]} adjustsFontSizeToFit>
                  {test.risk} Risk
                </Text>
              </View>
              <Text style={styles.scoreText}>Score: {test.score}%</Text>
            </View>
          </View>
          <ChevronRight size={20} color={Colors.text.tertiary} />
        </View>
      </TouchableOpacity>
    );
  };

  // Calculate trend based on test history
  const calculateTrend = () => {
    if (testHistory.length === 0) {
      // Use mock calculation for demo
      return {
        status: 'Stable',
        description: 'Your scores have remained consistent over the past 3 months',
      };
    }

    // TODO: Implement actual trend calculation from API data when available
    const hasImproved = Math.random() > 0.5; // Placeholder logic
    const hasDeteriorated = Math.random() > 0.7; // Placeholder logic

    if (hasDeteriorated) {
      return {
        status: 'Declining',
        description: 'Some indicators suggest a decline in motor function',
      };
    } else if (hasImproved) {
      return { status: 'Improving', description: 'Your scores show improvement in recent tests' };
    } else {
      return { status: 'Stable', description: 'Your scores have remained consistent over time' };
    }
  };

  const trend = calculateTrend();

  return (
    <Container>
      <AppHeader
        title="Test History"
        subtitle="Track your progress over time"
        onBack={handleBack}
      />

      <ScrollView style={styles.content}>
        {/* Trend Summary */}
        <View style={styles.trendCard}>
          <View style={styles.trendCardContent}>
            <View style={styles.trendTextContainer}>
              <Text style={styles.trendSubtitle}>Overall Trend</Text>
              <Text style={styles.trendTitle}>{trend.status}</Text>
            </View>
            <View style={styles.trendIconContainer}>
              <TrendingDown size={28} color={Colors.surface} />
            </View>
          </View>
          <Text style={styles.trendDescription}>{trend.description}</Text>
        </View>

        {/* Test History List */}
        <View style={styles.historyListContainer}>
          <Text style={styles.historyTitle}>Previous Tests</Text>

          {historyData.map((test, index) => renderTestItem(test, index))}
        </View>
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  trendCard: {
    backgroundColor: Colors.primary[600],
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  trendCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendTextContainer: {
    flex: 1,
  },
  trendSubtitle: {
    fontSize: 14,
    color: Colors.primary[100],
    marginBottom: 4,
  },
  trendTitle: {
    fontSize: 24,
    fontWeight: '600',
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
    fontSize: 14,
    color: Colors.primary[100],
  },
  historyListContainer: {
    marginBottom: 24,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  testItem: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 16,
    marginBottom: 12,
  },
  testItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  testIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: Colors.primary[100],
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  testInfoContainer: {
    flex: 1,
  },
  testDate: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  testDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scoreText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  insightsCard: {
    backgroundColor: Colors.green[100],
    borderWidth: 2,
    borderColor: Colors.green[200],
    borderRadius: 16,
    padding: 16,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.success,
    marginBottom: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  insightBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.text.success,
    marginTop: 6,
    marginRight: 8,
  },
  insightText: {
    fontSize: 14,
    color: Colors.text.success,
    flex: 1,
  },
});
