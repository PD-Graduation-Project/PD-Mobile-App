import { Activity, ChevronRight, Clock, Settings } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Container } from '@/components/ui/Container';
import { Colors } from '@/constants/Colors';
import { BorderRadius, ComponentSize, IconSize, Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

interface HomeScreenProps {
  userName: string;
  completedTests: number;
  totalTests: number;
  latestRisk: 'Low' | 'Medium' | 'High' | null;
  onStartNewTest: () => void;
  onViewHistory: () => void;
  onSettings: () => void;
}

export default function HomeScreen({
  userName,
  completedTests,
  totalTests,
  latestRisk,
  onStartNewTest,
  onViewHistory,
  onSettings,
}: HomeScreenProps) {
  return (
    <Container>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>
        <TouchableOpacity style={styles.settingsButton} onPress={onSettings} activeOpacity={0.7}>
          <Settings size={IconSize.lg} color={Colors.neutral[700]} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.mainContent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Hero Card */}
        <LinearGradient
          colors={[Colors.primary[600], Colors.primary[700]]}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}>
          <View style={styles.heroHeader}>
            <View style={styles.iconContainer}>
              <Activity size={IconSize['3xl']} color={Colors.text.inverse} />
            </View>
            <View style={styles.heroTextContainer}>
              <Text style={styles.heroTitle}>Parkinson&apos;s Detection</Text>
              <Text style={styles.heroSubtitle}>3 tests to help assess risk</Text>
            </View>
          </View>

          <View style={styles.testsContainer}>
            <View style={styles.testItem}>
              <View style={styles.bullet} />
              <Text style={styles.testText}>
                {completedTests}/{totalTests} Tests Completed
              </Text>
            </View>
            <View style={styles.testItem}>
              <View style={styles.bullet} />
              <Text style={styles.testText}>Last Assessment: {latestRisk || 'N/A'}</Text>
            </View>
            <View style={styles.testItem}>
              <View style={styles.bullet} />
              <Text style={styles.testText}>Recommended: Every 2-4 weeks</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.startButton} onPress={onStartNewTest} activeOpacity={0.8}>
            <Text style={styles.startButtonText}>
              {completedTests === 0
                ? 'Start New Test'
                : completedTests < totalTests
                  ? 'Continue Tests'
                  : 'Retake Tests'}
            </Text>
            <ChevronRight size={IconSize.md} color={Colors.primary[600]} />
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Actions */}
        <TouchableOpacity style={styles.actionCard} onPress={onViewHistory} activeOpacity={0.7}>
          <View style={styles.actionIconContainer}>
            <Clock size={IconSize.lg} color={Colors.primary[600]} />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Test History</Text>
            <Text style={styles.actionSubtitle}>View previous results</Text>
          </View>
          <ChevronRight size={IconSize.md} color={Colors.text.tertiary} />
        </TouchableOpacity>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Regular Testing Recommended</Text>
          {latestRisk ? (
            <Text style={styles.infoText}>
              Your latest assessment shows {latestRisk} risk. For best results, complete a test
              session every 2-4 weeks to track changes over time.
            </Text>
          ) : (
            <Text style={styles.infoText}>
              For best results, complete a test session every 2-4 weeks to track changes over time.
            </Text>
          )}
        </View>
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  welcomeText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  userName: {
    ...Typography.h2,
    fontWeight: '700',
  },
  settingsButton: {
    width: ComponentSize.iconContainerMd,
    height: ComponentSize.iconContainerMd,
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainContent: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['4xl'],
  },
  heroCard: {
    borderRadius: BorderRadius['2xl'],
    padding: Spacing['2xl'],
    marginBottom: Spacing.xl,
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  iconContainer: {
    width: ComponentSize.iconContainerLg,
    height: ComponentSize.iconContainerLg,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  heroTextContainer: {
    flex: 1,
  },
  heroTitle: {
    ...Typography.h3,
    fontWeight: '700',
    color: Colors.text.inverse,
    marginBottom: 4,
  },
  heroSubtitle: {
    ...Typography.bodySmall,
    color: Colors.primary[200],
  },
  testsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  testItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surface,
    marginRight: Spacing.md,
  },
  testText: {
    ...Typography.bodySmall,
    color: Colors.text.inverse,
  },
  startButton: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    height: ComponentSize.buttonLg,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startButtonText: {
    ...Typography.button,
    color: Colors.primary[600],
    marginRight: Spacing.sm,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  actionIconContainer: {
    width: ComponentSize.iconContainerMd,
    height: ComponentSize.iconContainerMd,
    backgroundColor: Colors.primary[100],
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.lg,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    ...Typography.label,
    marginBottom: 2,
  },
  actionSubtitle: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  infoCard: {
    backgroundColor: Colors.green[50],
    borderWidth: 2,
    borderColor: Colors.green[200],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  infoTitle: {
    ...Typography.label,
    color: Colors.text.success,
    marginBottom: 4,
  },
  infoText: {
    ...Typography.bodySmall,
    color: Colors.green[800],
    lineHeight: 20,
  },
});
