import { useState, useMemo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, CheckCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import Button from '@/components/ui/Button';
import { useTestsStore } from '@/store/testsStore';
import { useThemeColors } from '@/constants/Colors';
import { TREMOR_SUBTESTS, type TremorSubtest } from '@/constants/tremorSubtests';
import { queryClient } from '@/providers/QueryProvider';

export default function TremorTesting() {
  const Colors = useThemeColors();
  const { subtestConfig: rawConfig, testId: rawTestId } = useLocalSearchParams<{
    subtestConfig?: string | string[];
    testId?: string | string[];
  }>();

  const enabledSubtests = useMemo<TremorSubtest[]>(() => {
    try {
      const raw = Array.isArray(rawConfig) ? rawConfig[0] : rawConfig;
      if (!raw) return TREMOR_SUBTESTS;
      const config = JSON.parse(raw) as Record<string, boolean>;
      return TREMOR_SUBTESTS.filter((s) => config[s.key] !== false);
    } catch {
      return TREMOR_SUBTESTS;
    }
  }, [rawConfig]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const completeTest = useTestsStore((state) => state.completeTest);

  const currentSubtest = enabledSubtests[currentIndex];
  const totalTests = enabledSubtests.length;
  const progress = totalTests > 0 ? ((currentIndex + 1) / totalTests) * 100 : 0;
  const isLast = currentIndex === totalTests - 1;

  const handleNext = useCallback(() => {
    if (isLast) {
      completeTest('tremor-test', {});
      void queryClient.invalidateQueries({ queryKey: ['groups'] });
      router.dismissAll();
      router.replace('/(app)/test-selection');
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [completeTest, isLast]);

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.orange[500],
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    headerText: {
      color: Colors.surface,
      fontSize: 14,
      fontWeight: '500',
    },
    progressBarContainer: {
      paddingHorizontal: 24,
      paddingVertical: 4,
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    progressBar: {
      height: 4,
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: Colors.surface,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    instructionCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
      borderRadius: 24,
      padding: 32,
      alignItems: 'center',
      width: '100%',
      marginBottom: 24,
    },
    instructionIconContainer: {
      width: 96,
      height: 96,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    subtestName: {
      fontSize: 22,
      fontWeight: '600',
      color: Colors.surface,
      textAlign: 'center',
      marginBottom: 8,
    },
    subtestDescription: {
      fontSize: 15,
      color: 'rgba(255, 255, 255, 0.85)',
      textAlign: 'center',
      lineHeight: 22,
    },
    statusCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      marginBottom: 24,
    },
    statusDot: {
      width: 10,
      height: 10,
      backgroundColor: Colors.green[400],
      borderRadius: 5,
    },
    statusText: {
      fontSize: 14,
      color: 'rgba(255, 255, 255, 0.8)',
    },
    completedList: {
      width: '100%',
      gap: 6,
    },
    completedItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    completedText: {
      fontSize: 13,
      color: 'rgba(255, 255, 255, 0.5)',
    },
    footer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    nextButton: {
      backgroundColor: Colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    nextButtonText: {
      color: Colors.orange[800],
      fontSize: 16,
      fontWeight: '600',
      flexShrink: 0,
    },
  }), [Colors]);

  if (!currentSubtest) {
    return null;
  }

  const Icon = currentSubtest.icon;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <AppText style={styles.headerText}>
          Test {currentIndex + 1} of {totalTests}
        </AppText>
        <AppText style={styles.headerText}>{Math.round(progress)}%</AppText>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.instructionCard}>
          <View style={styles.instructionIconContainer}>
            <Icon size={48} color={Colors.surface} />
          </View>
          <AppText style={styles.subtestName}>{currentSubtest.name}</AppText>
          <AppText style={styles.subtestDescription}>{currentSubtest.description}</AppText>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusDot} />
          <AppText style={styles.statusText}>ESP32 sensors recording...</AppText>
        </View>

        <View style={styles.completedList}>
          {enabledSubtests.slice(0, currentIndex).map((subtest) => {
            return (
              <View key={subtest.key} style={styles.completedItem}>
                <CheckCircle size={16} color="rgba(255, 255, 255, 0.6)" />
                <AppText style={styles.completedText}>{subtest.name}</AppText>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <Button onPress={handleNext} style={styles.nextButton}>
          <AppText style={styles.nextButtonText}>
            {isLast ? 'Finish All Tests' : 'Next Test'}
          </AppText>
          <ChevronRight size={20} color={Colors.orange[800]} />
        </Button>
      </View>
    </SafeAreaView>
  );
}
