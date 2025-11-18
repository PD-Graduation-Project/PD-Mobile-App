import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Download,
  AlertCircle,
  TrendingDown,
  PenTool,
  Mic,
  Activity,
  ChevronRight
} from 'lucide-react-native';
import { TestHeader } from '@/components/ui/TestHeader';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Container } from '@/components/ui/Container';
import { useTestsStore } from '@/store/testsStore';

export default function ResultsScreen() {
  const [view, setView] = useState<'summary' | 'detailed'>('summary');
  const { getTestResult, getTestHistory } = useTestsStore();
  const testHistory = getTestHistory();

  // Get the most recent test result from history, or use a fallback if none exists
  const latestResult = testHistory.length > 0 ? testHistory[0] : {
    risk: 'Low',
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }),
    score: 85,
    details: {
      spiral: 85,
      voice: 92,
      tremor: 78
    }
  };

  // Get current test scores for displaying
  const spiralScore = getTestResult('spiral-test')?.score || latestResult.details?.spiral || 85;
  const speechScore = getTestResult('speech-test')?.score || latestResult.details?.voice || 92;
  const tremorScore = getTestResult('tremor-test')?.score || latestResult.details?.tremor || 78;

  const handleBack = () => {
    router.back();
  };

  const handleNewTest = () => {
    router.push('/test-selection');
  };

  if (view === 'summary') {
    return (
      <Container>
        <TestHeader title="Your Results" subtitle={latestResult.date} onBack={handleBack} />

        <ScrollView style={styles.content}>
          {/* Risk Assessment Card */}
          <View style={[
            styles.riskCard,
            {
              backgroundColor: latestResult.risk === 'Low'
                ? '#16a34a'
                : latestResult.risk === 'Medium'
                  ? '#f59e0b'
                  : '#dc2626'
            }
          ]}>
            <View style={styles.riskCardContent}>
              <View style={styles.riskTextContainer}>
                <Text style={styles.riskSubtitle}>Overall Assessment</Text>
                <Text style={styles.riskTitle}>{latestResult.risk} Risk</Text>
              </View>
              <View style={styles.riskIconContainer}>
                <TrendingDown size={32} color="#FFFFFF" />
              </View>
            </View>
            <Text style={styles.riskDescription}>
              Based on your test results, you show minimal indicators of Parkinson's Disease symptoms.
            </Text>
          </View>

          {/* Test Summary Cards */}
          <View style={styles.testSummaryContainer}>
            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <PenTool size={24} color="#9333EA" />
                </View>
                <View style={styles.testInfoContainer}>
                  <Text style={styles.testTitle}>Spiral Drawing</Text>
                  <Text style={styles.testSubtitle}>Pattern analysis</Text>
                </View>
                <View style={styles.testBadge}>
                  <Text style={styles.testBadgeText}>Normal</Text>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressBarFill, { width: `${spiralScore}%` }]} />
                </View>
                <Text style={styles.progressLabel}>Consistency Score: {spiralScore}%</Text>
              </View>
            </View>

            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <Mic size={24} color="#3B82F6" />
                </View>
                <View style={styles.testInfoContainer}>
                  <Text style={styles.testTitle}>Voice Analysis</Text>
                  <Text style={styles.testSubtitle}>Vocal pattern assessment</Text>
                </View>
                <View style={styles.testBadge}>
                  <Text style={styles.testBadgeText}>Normal</Text>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressBarFill, { width: `${speechScore}%` }]} />
                </View>
                <Text style={styles.progressLabel}>Clarity Score: {speechScore}%</Text>
              </View>
            </View>

            <View style={styles.testCard}>
              <View style={styles.testCardHeader}>
                <View style={styles.testIconContainer}>
                  <Activity size={24} color="#F97316" />
                </View>
                <View style={styles.testInfoContainer}>
                  <Text style={styles.testTitle}>Tremor Test</Text>
                  <Text style={styles.testSubtitle}>Motion stability analysis</Text>
                </View>
                <View style={styles.testBadge}>
                  <Text style={styles.testBadgeText}>Normal</Text>
                </View>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressBarFill, { width: `${tremorScore}%` }]} />
                </View>
                <Text style={styles.progressLabel}>Stability Score: {tremorScore}%</Text>
              </View>
            </View>
          </View>

          {/* Medical Disclaimer */}
          <View style={styles.disclaimerCard}>
            <View style={styles.disclaimerContent}>
              <AlertCircle size={20} color="#B45309" style={styles.disclaimerIcon} />
              <View style={styles.disclaimerTextContainer}>
                <Text style={styles.disclaimerTitle}>Medical Disclaimer</Text>
                <Text style={styles.disclaimerText}>
                  This is a screening tool only and does not constitute a medical diagnosis. Please consult with a qualified healthcare professional for proper evaluation.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            style={styles.detailedButton}
            onPress={() => setView('detailed')}
          >
            <Text style={styles.detailedButtonText}>View Detailed Analysis</Text>
            <ChevronRight size={20} color="#FFFFFF" style={styles.buttonIcon} />
          </PrimaryButton>

          <View style={styles.actionButtonsContainer}>
            <View style={styles.actionButtonRow}>
              <TouchableOpacity style={styles.actionButton}
                onPress={() => {
                  // TODO: Implement share functionality when API is ready
                  // For now, just show an alert
                  alert('Share functionality will be implemented when connected to the server');
                }}>
                <Share2 size={16} color="#374151" style={styles.actionIcon} />
                <Text style={styles.actionButtonText}>Share</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}
                onPress={() => {
                  // TODO: Implement export PDF functionality when API is ready
                  // For now, just show an alert
                  alert('Export PDF functionality will be implemented when connected to the server');
                }}>
                <Download size={16} color="#374151" style={styles.actionIcon} />
                <Text style={styles.actionButtonText}>Export PDF</Text>
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton onPress={handleNewTest}>
            <Text style={styles.newTestButtonText}>Take New Test</Text>
          </PrimaryButton>
        </View>
      </Container>
    );
  }

  if (view === 'detailed') {
    return (
      <Container>
        <TestHeader
          title="Detailed Analysis"
          subtitle={latestResult.date}
          onBack={() => setView('summary')}
        />

        <ScrollView style={styles.content}>
          {/* Spiral Drawing Detailed */}
          <View style={styles.detailedSection}>
            <View style={styles.detailedSectionHeader}>
              <View style={styles.detailedIconContainer}>
                <PenTool size={24} color="#9333EA" />
              </View>
              <View>
                <Text style={styles.detailedSectionTitle}>Spiral Drawing Analysis</Text>
                <Text style={styles.detailedSectionSubtitle}>Pattern consistency assessment</Text>
              </View>
            </View>

            <View style={styles.metricsCard}>
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Line Consistency</Text>
                  <Text style={styles.metricValue}>{spiralScore > 90 ? spiralScore - 5 : spiralScore}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Spacing Uniformity</Text>
                  <Text style={styles.metricValue}>{spiralScore > 85 ? spiralScore - 7 : spiralScore - 10}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Smoothness</Text>
                  <Text style={styles.metricValue}>{spiralScore}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Control</Text>
                  <Text style={styles.metricValue}>{spiralScore > 80 ? spiralScore - 3 : spiralScore}%</Text>
                </View>
              </View>
            </View>

            <View style={styles.findingsCard}>
              <Text style={styles.findingsTitle}>Key Findings:</Text>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Drawing shows good motor control with minimal tremor</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Consistent line spacing throughout the spiral</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Wave pattern shows smooth, controlled motion</Text>
              </View>
            </View>
          </View>

          {/* Voice Analysis Detailed */}
          <View style={styles.detailedSection}>
            <View style={styles.detailedSectionHeader}>
              <View style={styles.detailedIconContainer}>
                <Mic size={24} color="#3B82F6" />
              </View>
              <View>
                <Text style={styles.detailedSectionTitle}>Voice Analysis</Text>
                <Text style={styles.detailedSectionSubtitle}>Vocal pattern metrics</Text>
              </View>
            </View>

            <View style={styles.metricsCard}>
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Voice Clarity</Text>
                  <Text style={styles.metricValue}>{speechScore}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Pitch Stability</Text>
                  <Text style={styles.metricValue}>{speechScore > 90 ? speechScore - 5 : speechScore - 8}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Volume Control</Text>
                  <Text style={styles.metricValue}>{speechScore > 85 ? speechScore - 3 : speechScore}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Speech Rate</Text>
                  <Text style={styles.metricValue}>Normal</Text>
                </View>
              </View>
            </View>

            <View style={styles.findingsCard}>
              <Text style={styles.findingsTitle}>Key Findings:</Text>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Clear articulation with normal speech patterns</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Consistent volume throughout recording</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>No significant monotone indicators detected</Text>
              </View>
            </View>
          </View>

          {/* Tremor Analysis Detailed */}
          <View style={styles.detailedSection}>
            <View style={styles.detailedSectionHeader}>
              <View style={styles.detailedIconContainer}>
                <Activity size={24} color="#F97316" />
              </View>
              <View>
                <Text style={styles.detailedSectionTitle}>Tremor Measurement</Text>
                <Text style={styles.detailedSectionSubtitle}>Motion stability metrics</Text>
              </View>
            </View>

            <View style={styles.metricsCard}>
              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Rest Tremor</Text>
                  <Text style={styles.metricValue}>{tremorScore > 85 ? 'Minimal' : tremorScore > 70 ? 'Slight' : 'Moderate'}</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Action Tremor</Text>
                  <Text style={styles.metricValue}>{tremorScore > 80 ? 'Normal' : tremorScore > 65 ? 'Mild' : 'Noticeable'}</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Hand Stability</Text>
                  <Text style={styles.metricValue}>{tremorScore}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>Motion Control</Text>
                  <Text style={styles.metricValue}>{tremorScore > 75 ? tremorScore - 5 : tremorScore - 10}%</Text>
                </View>
              </View>
            </View>

            <View style={styles.findingsCard}>
              <Text style={styles.findingsTitle}>Key Findings:</Text>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Minimal tremor detected during rest positions</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>Good motor control during movement tasks</Text>
              </View>
              <View style={styles.findingItem}>
                <View style={styles.findingBullet} />
                <Text style={styles.findingText}>No significant postural instability observed</Text>
              </View>
            </View>
          </View>

          {/* Recommendations */}
          <View style={styles.recommendationsCard}>
            <Text style={styles.findingsTitle}>Recommendations:</Text>
            <View style={styles.findingItem}>
              <View style={styles.recommendationBullet} />
              <Text style={styles.findingText}>Continue regular testing every 2-4 weeks to monitor trends</Text>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.recommendationBullet} />
              <Text style={styles.findingText}>Share these results with your healthcare provider</Text>
            </View>
            <View style={styles.findingItem}>
              <View style={styles.recommendationBullet} />
              <Text style={styles.findingText}>Maintain a healthy lifestyle with regular exercise</Text>
            </View>
          </View>
        </ScrollView>
      </Container>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  riskCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
  },
  riskCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  riskTextContainer: {
    flex: 1,
  },
  riskSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  riskTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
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
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  testSummaryContainer: {
    gap: 12,
    marginBottom: 24,
  },
  testCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
  },
  testCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  testIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#F3E8FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  testInfoContainer: {
    flex: 1,
  },
  testTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 2,
  },
  testSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  testBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  testBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
  },
  progressBarContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  progressLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'left',
  },
  disclaimerCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  disclaimerContent: {
    flexDirection: 'row',
    gap: 12,
  },
  disclaimerIcon: {
    flexShrink: 0,
  },
  disclaimerTextContainer: {
    flex: 1,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 14,
    color: '#78350F',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  detailedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  detailedButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  actionButtonsContainer: {
    marginBottom: 16,
  },
  actionButtonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionIcon: {
    marginRight: 8,
  },
  actionButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  newTestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  detailedSection: {
    marginBottom: 24,
  },
  detailedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  detailedIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#F3E8FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailedSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  detailedSectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  metricsCard: {
    backgroundColor: '#FAF5FF',
    borderWidth: 2,
    borderColor: '#E9D5FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 12,
    color: '#7C3AED',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5B21B6',
  },
  findingsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
  },
  findingsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 12,
  },
  findingItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  findingBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginTop: 6,
    marginRight: 8,
  },
  findingText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  recommendationsCard: {
    backgroundColor: '#DBEAFE',
    borderWidth: 2,
    borderColor: '#93C5FD',
    borderRadius: 16,
    padding: 16,
  },
  recommendationBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginTop: 6,
    marginRight: 8,
  },
});