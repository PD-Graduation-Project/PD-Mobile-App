import { useState, useCallback, useEffect, useMemo } from 'react';
import { ScrollView, View, TouchableOpacity, StyleSheet, Switch, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppText from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useThemeColors } from '@/constants/Colors';
import { TREMOR_SUBTESTS } from '@/constants/tremorSubtests';
import { apiClient } from '@/services/apiClient';
import { Settings2, ChevronRight } from 'lucide-react-native';

export default function TremorConfig() {
  const Colors = useThemeColors();
  const { testSessionId: rawTestSessionId } = useLocalSearchParams<{
    testSessionId?: string | string[];
  }>();
  const testSessionId = Array.isArray(rawTestSessionId) ? rawTestSessionId[0] : rawTestSessionId;

  const [enabledSubtests, setEnabledSubtests] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExistingConfig = async () => {
      if (!testSessionId) {
        setEnabledSubtests(
          Object.fromEntries(TREMOR_SUBTESTS.map((s) => [s.key, s.defaultEnabled]))
        );
        setIsLoading(false);
        return;
      }

      try {
        const test = await apiClient.tests.get(Number(testSessionId));
        const existingConfig = test.config as Record<number, boolean> | undefined;

        if (existingConfig) {
          const configMap: Record<number, boolean> = {};
          for (let i = 0; i < TREMOR_SUBTESTS.length; i++) {
            configMap[i] = existingConfig[i] ?? TREMOR_SUBTESTS[i].defaultEnabled;
          }
          setEnabledSubtests(configMap);
        } else {
          setEnabledSubtests(
            Object.fromEntries(TREMOR_SUBTESTS.map((s) => [s.key, s.defaultEnabled]))
          );
        }
      } catch {
        setEnabledSubtests(
          Object.fromEntries(TREMOR_SUBTESTS.map((s) => [s.key, s.defaultEnabled]))
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadExistingConfig();
  }, [testSessionId]);

  const enabledCount = Object.values(enabledSubtests).filter(Boolean).length;

  const toggleSubtest = useCallback((key: number) => {
    setEnabledSubtests((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleAll = useCallback(() => {
    const allEnabled = enabledCount === TREMOR_SUBTESTS.length;
    setEnabledSubtests(Object.fromEntries(TREMOR_SUBTESTS.map((s) => [s.key, !allEnabled])));
  }, [enabledCount]);

  const styles = useMemo(() => StyleSheet.create({
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 24,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    summaryCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: Colors.orange[50],
      borderWidth: 2,
      borderColor: Colors.orange[200],
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      gap: 12,
    },
    summaryTextContainer: {
      flex: 1,
    },
    summaryTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: Colors.orange[800],
      marginBottom: 4,
    },
    summaryDescription: {
      fontSize: 13,
      color: Colors.orange[700],
      lineHeight: 18,
    },
    toggleAllRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    toggleAllText: {
      fontSize: 14,
      fontWeight: '600',
      color: Colors.text.secondary,
    },
    toggleAllButton: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      backgroundColor: Colors.orange[100],
      borderRadius: 8,
    },
    toggleAllButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: Colors.orange[700],
    },
    subtestRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.neutral[50],
      borderWidth: 1.5,
      borderColor: Colors.neutral[200],
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
      gap: 12,
    },
    subtestRowEnabled: {
      backgroundColor: Colors.surface,
      borderColor: Colors.orange[200],
    },
    subtestIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    subtestIconEnabled: {
      backgroundColor: Colors.orange[100],
    },
    subtestIconDisabled: {
      backgroundColor: Colors.neutral[100],
    },
    subtestInfo: {
      flex: 1,
    },
    subtestName: {
      fontSize: 14,
      fontWeight: '600',
      color: Colors.text.primary,
      marginBottom: 2,
    },
    subtestNameDisabled: {
      color: Colors.text.tertiary,
    },
    subtestDescription: {
      fontSize: 12,
      color: Colors.text.secondary,
      lineHeight: 16,
    },
    footer: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
    continueButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    continueButtonText: {
      color: Colors.surface,
      fontSize: 16,
      fontWeight: '600',
      flexShrink: 0,
    },
  }), [Colors]);

  if (isLoading || Object.keys(enabledSubtests).length === 0) {
    return (
      <Container>
        <AppHeader title="Configure Subtests" subtitle="Step 2 of 5" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
        </View>
      </Container>
    );
  }

  const handleContinue = async () => {
    const config = JSON.stringify(enabledSubtests);

    if (testSessionId) {
      try {
        await apiClient.tests.reset(Number(testSessionId), enabledSubtests);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update test config';
        Alert.alert('Error', msg);
        return;
      }
    }

    router.push({
      pathname: '/tests/tremor-test/connecting',
      params: {
        subtestConfig: config,
        ...(testSessionId ? { testSessionId } : {}),
      },
    });
  };

  return (
    <Container>
      <AppHeader title="Configure Subtests" subtitle="Step 2 of 5" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <Settings2 size={24} color={Colors.orange[600]} />
          <View style={styles.summaryTextContainer}>
            <AppText style={styles.summaryTitle}>
              {enabledCount} of {TREMOR_SUBTESTS.length} subtests selected
            </AppText>
            <AppText style={styles.summaryDescription}>
              Choose which tremor subtests to perform. The ESP32 device will run only the selected
              tests.
            </AppText>
          </View>
        </View>

        <View style={styles.toggleAllRow}>
          <AppText style={styles.toggleAllText}>
            {enabledCount === TREMOR_SUBTESTS.length ? 'Deselect All' : 'Select All'}
          </AppText>
          <TouchableOpacity onPress={toggleAll} style={styles.toggleAllButton}>
            <AppText style={styles.toggleAllButtonText}>
              {enabledCount === TREMOR_SUBTESTS.length ? 'Clear' : 'All'}
            </AppText>
          </TouchableOpacity>
        </View>

        {TREMOR_SUBTESTS.map((subtest) => {
          const Icon = subtest.icon;
          const enabled = enabledSubtests[subtest.key] ?? true;
          return (
            <TouchableOpacity
              key={subtest.key}
              style={[styles.subtestRow, enabled && styles.subtestRowEnabled]}
              onPress={() => toggleSubtest(subtest.key)}
              activeOpacity={0.7}>
              <View
                style={[
                  styles.subtestIconContainer,
                  enabled ? styles.subtestIconEnabled : styles.subtestIconDisabled,
                ]}>
                <Icon size={20} color={enabled ? Colors.orange[700] : Colors.neutral[400]} />
              </View>
              <View style={styles.subtestInfo}>
                <AppText style={[styles.subtestName, !enabled && styles.subtestNameDisabled]}>
                  {subtest.name}
                </AppText>
                <AppText style={styles.subtestDescription}>{subtest.description}</AppText>
              </View>
              <Switch
                value={enabled}
                onValueChange={() => toggleSubtest(subtest.key)}
                trackColor={{ false: Colors.neutral[300], true: Colors.orange[300] }}
                thumbColor={enabled ? Colors.orange[500] : Colors.neutral[100]}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          variant="primary"
          onPress={handleContinue}
          disabled={enabledCount === 0}
          style={styles.continueButton}>
          <AppText style={styles.continueButtonText}>
            Continue with {enabledCount} {enabledCount === 1 ? 'test' : 'tests'}
          </AppText>
          <ChevronRight size={20} color={Colors.surface} />
        </Button>
      </View>
    </Container>
  );
}
