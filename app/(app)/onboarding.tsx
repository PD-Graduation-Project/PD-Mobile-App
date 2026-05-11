import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  TouchableOpacity,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AppText from '@/components/ui/AppText';
import {
  Activity,
  ClipboardList,
  Shield,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';

import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing, BorderRadius } from '@/constants/Spacing';
import Button from '@/components/ui/Button';
import { useUpdateQuestionnaire } from '@/hooks/useQuestionnaire';
import { QuestionnaireUpdateRequest } from '@/types/api';
import { QUESTIONNAIRE_QUESTIONS, WELCOME_SLIDES, WelcomeSlide } from '@/constants/questions';

type IconName = 'Activity' | 'ClipboardList' | 'Shield';

const getIcon = (name: IconName, size: number, color: string) => {
  switch (name) {
    case 'Activity':
      return <Activity size={size} color={color} />;
    case 'ClipboardList':
      return <ClipboardList size={size} color={color} />;
    case 'Shield':
      return <Shield size={size} color={color} />;
    default:
      return <Activity size={size} color={color} />;
  }
};

export default function OnBoarding() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<QuestionnaireUpdateRequest>({});
  const slideRef = useRef<FlatList>(null);
  const slideIndexRef = useRef(0);
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const submitMutation = useUpdateQuestionnaire();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    sectionContainer: {
      flex: 1,
    },
    flatList: {
      flex: 1,
    },
    skipButton: {
      alignSelf: 'flex-end',
      padding: Spacing.lg,
    },
    skipText: {
      ...Typography.buttonSmall,
      color: Colors.text.secondary,
    },
    slideContainer: {
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: Spacing['3xl'],
    },
    iconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: Colors.primary[50],
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing['3xl'],
    },
    title: {
      ...Typography.h1,
      textAlign: 'center',
      marginBottom: Spacing.lg,
    },
    description: {
      ...Typography.body,
      textAlign: 'center',
      marginBottom: Spacing['3xl'],
    },
    bulletsContainer: {
      width: '100%',
      alignItems: 'flex-start',
    },
    bulletItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    bulletText: {
      ...Typography.body,
      marginLeft: Spacing.md,
      color: Colors.text.primary,
    },
    footer: {
      padding: Spacing['2xl'],
      paddingBottom: Spacing.lg,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: Spacing.xl,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: Colors.neutral[300],
      marginHorizontal: 4,
    },
    activeDot: {
      backgroundColor: Colors.primary[500],
      width: 24,
    },
    nextButton: {
      width: '100%',
    },
    questionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Spacing.lg,
      paddingTop: Spacing.sm,
    },
    backButton: {
      padding: Spacing.sm,
      marginRight: Spacing.md,
    },
    progressContainer: {
      flex: 1,
    },
    progressText: {
      ...Typography.label,
      marginBottom: Spacing.xs,
    },
    progressBarBg: {
      height: 6,
      backgroundColor: Colors.neutral[200],
      borderRadius: BorderRadius.full,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: Colors.primary[500],
      borderRadius: BorderRadius.full,
    },
    questionCard: {
      backgroundColor: Colors.surface,
      margin: Spacing['2xl'],
      padding: Spacing['3xl'],
      borderRadius: BorderRadius.xl,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
      elevation: 2,
      minHeight: 200,
      justifyContent: 'center',
    },
    questionText: {
      ...Typography.h2,
      textAlign: 'center',
      lineHeight: 34,
    },
    answerButtons: {
      paddingHorizontal: Spacing['2xl'],
      gap: Spacing.lg,
    },
    answerButton: {
      height: 64,
      borderRadius: BorderRadius.lg,
      borderWidth: 2,
      borderColor: Colors.neutral[200],
      backgroundColor: Colors.surface,
    },
    answerButtonText: {
      ...Typography.h3,
      color: Colors.text.primary,
    },
    completionContainer: {
      flex: 1,
      justifyContent: 'space-between',
    },
    completionContent: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing['3xl'],
    },
    completionIcon: {
      marginBottom: Spacing['2xl'],
      backgroundColor: Colors.green[50],
      padding: Spacing['2xl'],
      borderRadius: BorderRadius.full,
    },
    completionTitle: {
      ...Typography.h1,
      color: Colors.text.primary,
      marginBottom: Spacing.md,
    },
    completionText: {
      ...Typography.body,
      textAlign: 'center',
    },
    fullWidthButton: {
      width: '100%',
    },
  }), [Colors, Typography]);

  const handleNextSlide = useCallback(() => {
    const current = slideIndexRef.current;
    if (current < 2) {
      const next = current + 1;
      slideRef.current?.scrollToIndex({ index: next, animated: true });
      slideIndexRef.current = next;
      setCurrentStep(next);
    } else {
      setCurrentStep(3);
    }
  }, []);

  const skipWelcome = useCallback(() => {
    router.replace('/home');
  }, []);

  const handleMomentumScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / slideSize);
    if (index >= 0 && index <= 2) {
      slideIndexRef.current = index;
      setCurrentStep(index);
    }
  }, []);

  const renderWelcomeSlide = useCallback(
    ({ item }: { item: WelcomeSlide }) => (
      <View style={[styles.slideContainer, { width }]}>
        <View style={styles.iconContainer}>
          {getIcon(item.icon as IconName, 64, Colors.primary[500])}
        </View>
        <AppText style={styles.title}>{item.title}</AppText>
        <AppText style={styles.description}>{item.description}</AppText>
        <View style={styles.bulletsContainer}>
          {item.bullets.map((bullet, i) => (
            <View key={i} style={styles.bulletItem}>
              <CheckCircle size={20} color={Colors.primary[500]} />
              <AppText style={styles.bulletText}>{bullet}</AppText>
            </View>
          ))}
        </View>
      </View>
    ),
    [width, Colors, styles]
  );

  const handleAnswer = useCallback(
    (answer: boolean) => {
      const qIndex = currentStep - 3;
      const qId = QUESTIONNAIRE_QUESTIONS[qIndex].id as keyof QuestionnaireUpdateRequest;

      setAnswers((prev) => ({ ...prev, [qId]: answer }));

      if (currentStep < 30) {
        setCurrentStep((prev) => prev + 1);
      } else {
        setCurrentStep(31);
      }
    },
    [currentStep]
  );

  const handlePreviousQuestion = useCallback(() => {
    setCurrentStep((prev) => prev - 1);
  }, []);

  const handleComplete = async () => {
    try {
      if (Object.keys(answers).length === 28) {
        await submitMutation.mutateAsync(answers as QuestionnaireUpdateRequest);
      }
      router.replace('/home');
    } catch (error) {
      console.error('Failed to submit questionnaire', error);
      router.replace('/home');
    }
  };

  const qIndex = currentStep - 3;
  const question = currentStep >= 3 && currentStep <= 30 ? QUESTIONNAIRE_QUESTIONS[qIndex] : null;
  const progress = question ? ((qIndex + 1) / 28) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      {currentStep < 3 && (
        <View style={styles.sectionContainer}>
          <TouchableOpacity style={styles.skipButton} onPress={skipWelcome}>
            <AppText style={styles.skipText}>Skip</AppText>
          </TouchableOpacity>
          <FlatList
            ref={slideRef}
            data={WELCOME_SLIDES}
            renderItem={renderWelcomeSlide}
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled
            bounces={false}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            style={styles.flatList}
            keyExtractor={(item) => item.id}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
          />
          <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
            <View style={styles.pagination}>
              {WELCOME_SLIDES.map((_, i) => (
                <View key={i} style={[styles.dot, currentStep === i && styles.activeDot]} />
              ))}
            </View>
            <Button
              onPress={handleNextSlide}
              style={styles.nextButton}
              icon={ChevronRight}
              iconPosition="right">
              {currentStep === 2 ? 'Start Questionnaire' : 'Next'}
            </Button>
          </View>
        </View>
      )}

      {currentStep >= 3 && currentStep <= 30 && question && (
        <View style={styles.sectionContainer}>
          <View style={styles.questionHeader}>
            {qIndex > 0 ? (
              <TouchableOpacity onPress={handlePreviousQuestion} style={styles.backButton}>
                <ChevronLeft size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            ) : (
              <View style={[styles.backButton, { opacity: 0 }]}>
                <ChevronLeft size={24} color={Colors.text.primary} />
              </View>
            )}
            <View style={styles.progressContainer}>
              <AppText style={styles.progressText}>Question {qIndex + 1} of 28</AppText>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
              </View>
            </View>
          </View>

          <View style={styles.questionCard}>
            <AppText style={styles.questionText}>{question.text}</AppText>
          </View>

          <View style={styles.answerButtons}>
            <Button
              variant="outline"
              onPress={() => handleAnswer(true)}
              style={styles.answerButton}
              textStyle={styles.answerButtonText}>
              <AppText>Yes</AppText>
            </Button>
            <Button
              variant="outline"
              onPress={() => handleAnswer(false)}
              style={styles.answerButton}
              textStyle={styles.answerButtonText}>
              <AppText>No</AppText>
            </Button>
          </View>
        </View>
      )}

      {currentStep === 31 && (
        <View style={styles.completionContainer}>
          <View style={styles.completionContent}>
            <View style={styles.completionIcon}>
              <CheckCircle size={80} color={Colors.green[500]} />
            </View>
            <AppText style={styles.completionTitle}>You&apos;re All Set!</AppText>
            <AppText style={styles.completionText}>
              Thank you for completing the questionnaire. You can now start taking tests to assess
              your risk profile.
            </AppText>
          </View>
          <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
            <Button
              onPress={handleComplete}
              style={styles.fullWidthButton}
              loading={submitMutation.isPending}>
              <AppText>Get Started</AppText>
            </Button>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
