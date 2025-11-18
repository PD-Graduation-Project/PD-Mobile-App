import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Container } from '@/components/ui/Container';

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
          <Ionicons name="settings-outline" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.mainContent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Hero Card */}
        <LinearGradient
          colors={['#2563EB', '#1D4ED8']}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}>
          <View style={styles.heroHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="pulse" size={40} color="white" />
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
              {completedTests === 0 ? 'Start New Test' :
               completedTests < totalTests ? 'Continue Tests' : 'Retake Tests'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#2563EB" />
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick Actions */}
        <TouchableOpacity style={styles.actionCard} onPress={onViewHistory} activeOpacity={0.7}>
          <View style={styles.actionIconContainer}>
            <Ionicons name="time-outline" size={24} color="#2563EB" />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Test History</Text>
            <Text style={styles.actionSubtitle}>View previous results</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Regular Testing Recommended</Text>
          {latestRisk ? (
            <Text style={styles.infoText}>
              Your latest assessment shows {latestRisk} risk. For best results, complete a test session every 2-4 weeks to track changes over time.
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
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  welcomeText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  settingsButton: {
    width: 48,
    height: 48,
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainContent: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  heroTextContainer: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#BFDBFE',
  },
  testsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  testItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    marginRight: 12,
  },
  testText: {
    fontSize: 14,
    color: 'white',
  },
  startButton: {
    flexDirection: 'row',
    backgroundColor: 'white',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563EB',
    marginRight: 8,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#DBEAFE',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoCard: {
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065F46',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#047857',
    lineHeight: 20,
  },
});
