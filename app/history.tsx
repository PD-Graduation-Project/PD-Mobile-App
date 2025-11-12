import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { 
  ArrowLeft, 
  TrendingDown, 
  Calendar, 
  ChevronRight 
} from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { Container } from '@/components/ui/Container';

export default function HistoryScreen() {
  const historyData = [
    { date: 'October 22, 2025', risk: 'Low', score: 88 },
    { date: 'October 8, 2025', risk: 'Low', score: 86 },
    { date: 'September 24, 2025', risk: 'Low', score: 87 },
    { date: 'September 10, 2025', risk: 'Medium', score: 72 },
  ];

  const handleBack = () => {
    router.back();
  };

  const getRiskColor = (risk: string) => {
    if (risk === 'Low') return { background: '#D1FAE5', text: '#065F46' };
    if (risk === 'Medium') return { background: '#FEF3C7', text: '#92400E' };
    return { background: '#FECACA', text: '#B91C1C' };
  };

  const renderTestItem = (test: { date: string; risk: string; score: number }, index: number) => {
    const riskColors = getRiskColor(test.risk);
    
    return (
      <TouchableOpacity 
        key={index}
        style={styles.testItem}
        onPress={() => {
          // Navigate to detailed results for this test
          // For now, just navigate to the results screen
          router.push('/results');
        }}
      >
        <View style={styles.testItemContent}>
          <View style={styles.testIconContainer}>
            <Calendar size={24} color="#3B82F6" />
          </View>
          <View style={styles.testInfoContainer}>
            <Text style={styles.testDate}>{test.date}</Text>
            <View style={styles.testDetailsRow}>
              <View style={[styles.riskBadge, { backgroundColor: riskColors.background }]}>
                <Text style={[styles.riskText, { color: riskColors.text }]}>{test.risk} Risk</Text>
              </View>
              <Text style={styles.scoreText}>Score: {test.score}%</Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9CA3AF" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Container>
      <TestHeader title="Test History" subtitle="Track your progress over time" onBack={handleBack} />

      <ScrollView style={styles.content}>
        {/* Trend Summary */}
        <View style={styles.trendCard}>
          <View style={styles.trendCardContent}>
            <View style={styles.trendTextContainer}>
              <Text style={styles.trendSubtitle}>Overall Trend</Text>
              <Text style={styles.trendTitle}>Stable</Text>
            </View>
            <View style={styles.trendIconContainer}>
              <TrendingDown size={28} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.trendDescription}>
            Your scores have remained consistent over the past 3 months
          </Text>
        </View>

        {/* Test History List */}
        <View style={styles.historyListContainer}>
          <Text style={styles.historyTitle}>Previous Tests</Text>
          
          {historyData.map((test, index) => renderTestItem(test, index))}
        </View>

        {/* Insights Card */}
        <View style={styles.insightsCard}>
          <Text style={styles.insightsTitle}>Insights</Text>
          <View style={styles.insightItem}>
            <View style={styles.insightBullet} />
            <Text style={styles.insightText}>Consistent low-risk assessments indicate good motor control</Text>
          </View>
          <View style={styles.insightItem}>
            <View style={styles.insightBullet} />
            <Text style={styles.insightText}>Regular testing helps detect early changes</Text>
          </View>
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
    backgroundColor: '#2563EB',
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
    color: '#DBEAFE',
    marginBottom: 4,
  },
  trendTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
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
    color: '#DBEAFE',
  },
  historyListContainer: {
    marginBottom: 24,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 12,
  },
  testItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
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
    backgroundColor: '#DBEAFE',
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
    color: '#1E3A8A',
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
    color: '#6B7280',
  },
  insightsCard: {
    backgroundColor: '#D1FAE5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 16,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065F46',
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
    backgroundColor: '#065F46',
    marginTop: 6,
    marginRight: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#065F46',
    flex: 1,
  },
});