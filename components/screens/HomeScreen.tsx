import { useMemo } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Image, useColorScheme } from 'react-native';
import { ChevronRight, Clock, Plus, Settings, AlertTriangle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Container } from '@/components/ui/Container';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { BorderRadius, ComponentSize, IconSize, Spacing } from '@/constants/Spacing';

interface HomeScreenProps {
  userName: string;
  latestRisk: 'Low' | 'Medium' | 'High' | null;
  continueLabel: string;
  showNewGroupButton: boolean;
  newGroupEnabled: boolean;
  profileIncomplete: boolean;
  questionnaireIncomplete: boolean;
  onContinueTest: () => void;
  onStartNewGroup: () => void;
  onViewHistory: () => void;
  onSettings: () => void;
  onCompleteProfile: () => void;
  onCompleteQuestionnaire: () => void;
}

export default function HomeScreen({
  userName,
  latestRisk,
  continueLabel,
  showNewGroupButton,
  newGroupEnabled,
  profileIncomplete,
  questionnaireIncomplete,
  onContinueTest,
  onStartNewGroup,
  onViewHistory,
  onSettings,
  onCompleteProfile,
  onCompleteQuestionnaire,
}: HomeScreenProps) {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const scheme = useColorScheme();
  const heroGradient = useMemo(() => scheme === 'dark'
    ? ['#1C3461', '#172554'] as const
    : [Colors.primary[600], Colors.primary[700]] as const,
    [scheme, Colors]);
  const styles = useMemo(() => StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing['2xl'],
      paddingTop: Spacing['2xl'],
      paddingBottom: Spacing.xl,
      backgroundColor: Colors.surface,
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
      shadowColor: '#000000',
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
    heroLogoImage: {
      width: 120,
      height: 46,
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
      flex: 1,
      flexDirection: 'row',
      backgroundColor: Colors.surface,
      minHeight: ComponentSize.buttonLg,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    startButtonRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
      alignItems: 'center',
    },
    newGroupButton: {
      width: ComponentSize.buttonLg,
      height: ComponentSize.buttonLg,
      backgroundColor: Colors.surface,
      borderRadius: BorderRadius.lg,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    newGroupButtonDisabled: {
      backgroundColor: Colors.neutral[200],
    },
    startButtonText: {
      ...Typography.button,
      color: Colors.primary[600],
      marginRight: Spacing.sm,
      flexShrink: 0,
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
    warningCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.surface,
      borderWidth: 2,
      borderColor: Colors.orange[300],
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    warningIconContainer: {
      width: ComponentSize.iconContainerMd,
      height: ComponentSize.iconContainerMd,
      backgroundColor: Colors.orange[100],
      borderRadius: BorderRadius.full,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    warningTextContainer: {
      flex: 1,
    },
    warningTitle: {
      ...Typography.label,
      marginBottom: 2,
    },
    warningSubtitle: {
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
  }), [Colors, Typography]);

  return (
    <Container>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <AppText style={styles.welcomeText}>Welcome back,</AppText>
          <AppText style={styles.userName}>{userName}</AppText>
        </View>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={onSettings}
          activeOpacity={0.7}
          testID="settings-button">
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
          colors={heroGradient}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}>
          <View style={styles.heroHeader}>
            <Image source={require('../../assets/logo-inapp.png')} style={styles.heroLogoImage} resizeMode="contain" tintColor={Colors.text.inverse} />
            <View style={styles.heroTextContainer}>
              <AppText style={styles.heroTitle}>Parkinson&apos;s Detection</AppText>
            </View>
          </View>

          <View style={styles.testsContainer}>
            <View style={styles.testItem}>
              <View style={styles.bullet} />
              <AppText style={styles.testText}>Last Assessment: {latestRisk || 'N/A'}</AppText>
            </View>
            <View style={styles.testItem}>
              <View style={styles.bullet} />
              <AppText style={styles.testText}>Recommended: Every 2-4 weeks</AppText>
            </View>
          </View>

          <View style={styles.startButtonRow}>
            <TouchableOpacity
              style={styles.startButton}
              onPress={onContinueTest}
              activeOpacity={0.8}>
              <AppText style={styles.startButtonText}>{continueLabel}</AppText>
              <ChevronRight size={IconSize.md} color={Colors.primary[600]} />
            </TouchableOpacity>

            {showNewGroupButton && (
              <TouchableOpacity
                style={[styles.newGroupButton, !newGroupEnabled && styles.newGroupButtonDisabled]}
                onPress={newGroupEnabled ? onStartNewGroup : undefined}
                activeOpacity={newGroupEnabled ? 0.8 : 1}>
                <Plus
                  size={IconSize.md}
                  color={newGroupEnabled ? Colors.primary[600] : Colors.neutral[400]}
                />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>

        {/* Warning Notices */}
        {profileIncomplete && (
          <TouchableOpacity
            style={styles.warningCard}
            onPress={onCompleteProfile}
            activeOpacity={0.7}>
            <View style={styles.warningIconContainer}>
              <AlertTriangle size={IconSize.lg} color={Colors.orange[600]} />
            </View>
            <View style={styles.warningTextContainer}>
              <AppText style={styles.warningTitle}>Complete Your Profile</AppText>
              <AppText style={styles.warningSubtitle}>
                Add your age, height, weight, and gender for accurate results
              </AppText>
            </View>
            <ChevronRight size={IconSize.md} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}

        {questionnaireIncomplete && (
          <TouchableOpacity
            style={styles.warningCard}
            onPress={onCompleteQuestionnaire}
            activeOpacity={0.7}>
            <View style={styles.warningIconContainer}>
              <AlertTriangle size={IconSize.lg} color={Colors.red[500]} />
            </View>
            <View style={styles.warningTextContainer}>
              <AppText style={styles.warningTitle}>Complete Questionnaire</AppText>
              <AppText style={styles.warningSubtitle}>
                Answer all 28 questions to get accurate risk assessment
              </AppText>
            </View>
            <ChevronRight size={IconSize.md} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <TouchableOpacity style={styles.actionCard} onPress={onViewHistory} activeOpacity={0.7}>
          <View style={styles.actionIconContainer}>
            <Clock size={IconSize.lg} color={Colors.primary[600]} />
          </View>
          <View style={styles.actionTextContainer}>
            <AppText style={styles.actionTitle}>Test History</AppText>
            <AppText style={styles.actionSubtitle}>View previous results</AppText>
          </View>
          <ChevronRight size={IconSize.md} color={Colors.text.tertiary} />
        </TouchableOpacity>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <AppText style={styles.infoTitle}>Regular Testing Recommended</AppText>
          {latestRisk ? (
            <AppText style={styles.infoText}>
              Your latest assessment shows {latestRisk} risk. For best results, complete a test
              session every 2-4 weeks to track changes over time.
            </AppText>
          ) : (
            <AppText style={styles.infoText}>
              For best results, complete a test session every 2-4 weeks to track changes over time.
            </AppText>
          )}
        </View>
      </ScrollView>
    </Container>
  );
}
