import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@/components/ui/AppText';
import FormField from '@/components/ui/FormField';
import { AppHeader } from '@/components/ui/AppHeader';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/ui/AlertModal';
import { useThemeColors } from '@/constants/Colors';
import { getTypography } from '@/constants/Typography';
import { Spacing, BorderRadius, ComponentSize } from '@/constants/Spacing';
import { useUser, useUpdateUser } from '@/hooks/useUser';
import { Gender, UpdateUserRequest } from '@/types/api';
import { profileSchema, formatZodErrors } from '@/lib/validation';

export default function ProfileScreen() {
  const Colors = useThemeColors();
  const Typography = getTypography(Colors);
  const { data: user, isLoading, isError, refetch } = useUser();
  const updateUser = useUpdateUser();

  const [age, setAge] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [pdFamily, setPdFamily] = useState<boolean>(false);
  const [pdFirstDegree, setPdFirstDegree] = useState<boolean>(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setAge(user.age?.toString() || '');
      setHeight(user.height?.toString() || '');
      setWeight(user.weight?.toString() || '');
      setGender(user.gender || null);
      setPdFamily(user.pd_appearance_in_kinship || false);
      setPdFirstDegree(user.pd_appearance_in_first_grade_kinship || false);
    }
  }, [user]);

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSave = async () => {
    const result = profileSchema.safeParse({ age, height, weight });
    if (!result.success) {
      setErrors(formatZodErrors(result.error));
      return;
    }

    try {
      const data: UpdateUserRequest = {
        age: age ? parseInt(age, 10) : null,
        height: height ? parseFloat(height) : null,
        weight: weight ? parseFloat(weight) : null,
        gender: gender,
        pd_appearance_in_kinship: pdFamily,
        pd_appearance_in_first_grade_kinship: pdFirstDegree,
      };

      await updateUser.mutateAsync(data);
      setErrors({});
      setSuccessModalVisible(true);
    } catch {
      setErrorModalVisible(true);
    }
  };

  const renderGenderChip = (label: string, value: Gender) => {
    const isSelected = gender === value;
    return (
      <TouchableOpacity
        style={[styles.chip, isSelected && styles.chipSelected]}
        onPress={() => setGender(value)}
        activeOpacity={0.7}>
        <AppText style={[styles.chipText, isSelected && styles.chipTextSelected]}>{label}</AppText>
      </TouchableOpacity>
    );
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safeArea: {
          flex: 1,
          backgroundColor: Colors.background,
        },
        container: {
          flex: 1,
        },
        content: {
          padding: Spacing['2xl'],
          paddingBottom: Spacing['4xl'],
        },
        centerContainer: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: Spacing['2xl'],
        },
        errorText: {
          ...Typography.body,
          color: Colors.text.danger,
          marginBottom: Spacing.lg,
        },
        retryButton: {
          minWidth: 120,
        },
        avatarContainer: {
          alignItems: 'center',
          marginBottom: Spacing['3xl'],
        },
        avatar: {
          width: ComponentSize.avatarLg,
          height: ComponentSize.avatarLg,
          borderRadius: BorderRadius.full,
          backgroundColor: Colors.primary[100],
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: Spacing.md,
          borderWidth: 2,
          borderColor: Colors.primary[200],
        },
        avatarText: {
          fontSize: 32,
          fontWeight: '700',
          color: Colors.primary[700],
        },
        emailText: {
          ...Typography.body,
          color: Colors.text.secondary,
        },
        formSection: {
          backgroundColor: Colors.surface,
          borderRadius: BorderRadius.xl,
          padding: Spacing.xl,
          marginBottom: Spacing['2xl'],
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        },
        sectionTitle: {
          ...Typography.h4,
          marginBottom: Spacing.lg,
          color: Colors.text.primary,
        },
        row: {
          flexDirection: 'row',
        },
        chipGroup: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: Spacing.sm,
        },
        chip: {
          backgroundColor: Colors.background,
          borderWidth: 1,
          borderColor: Colors.border,
          borderRadius: BorderRadius.full,
          paddingVertical: Spacing.sm,
          paddingHorizontal: Spacing.lg,
        },
        chipSelected: {
          backgroundColor: Colors.primary[50],
          borderColor: Colors.primary[500],
        },
        chipText: {
          ...Typography.bodySmall,
          color: Colors.text.secondary,
          fontWeight: '500',
        },
        chipTextSelected: {
          color: Colors.primary[700],
        },
        switchRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingVertical: Spacing.sm,
          marginBottom: Spacing.sm,
        },
        switchLabel: {
          ...Typography.body,
          color: Colors.text.primary,
          flex: 1,
        },
        saveButton: {
          marginTop: Spacing.md,
        },
      }),
    [Colors, Typography]
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <AppHeader title="Profile" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <AppHeader title="Profile" />
        <View style={styles.centerContainer}>
          <AppText style={styles.errorText}>Failed to load profile</AppText>
          <Button onPress={() => refetch()} variant="outline" style={styles.retryButton}>
            <AppText>Retry</AppText>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const initial = user.email ? user.email.charAt(0).toUpperCase() : '?';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Profile" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>{initial}</AppText>
          </View>
          <AppText style={styles.emailText}>{user.email}</AppText>
        </View>

        <View style={styles.formSection}>
          <AppText style={styles.sectionTitle}>Personal Details</AppText>

          <FormField
            label="Age"
            value={age}
            onChangeText={(text) => {
              setAge(text);
              clearError('age');
            }}
            error={errors.age}
            keyboardType="numeric"
            placeholder="e.g. 65"
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: Spacing.sm }}>
              <FormField
                label="Height (cm)"
                value={height}
                onChangeText={(text) => {
                  setHeight(text);
                  clearError('height');
                }}
                error={errors.height}
                keyboardType="numeric"
                placeholder="e.g. 175"
              />
            </View>

            <View style={{ flex: 1, marginLeft: Spacing.sm }}>
              <FormField
                label="Weight (kg)"
                value={weight}
                onChangeText={(text) => {
                  setWeight(text);
                  clearError('weight');
                }}
                error={errors.weight}
                keyboardType="numeric"
                placeholder="e.g. 70"
              />
            </View>
          </View>

          <View style={{ marginBottom: Spacing.lg }}>
            <AppText
              style={{
                ...Typography.label,
                marginBottom: Spacing.sm,
                color: Colors.text.secondary,
              }}>
              Gender
            </AppText>
            <View style={styles.chipGroup}>
              {renderGenderChip('Male', 'male')}
              {renderGenderChip('Female', 'female')}
              {renderGenderChip('Other', 'other')}
              {renderGenderChip('Prefer not to say', 'prefer_not_to_say')}
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <AppText style={styles.sectionTitle}>Medical History</AppText>

          <View style={styles.switchRow}>
            <AppText style={styles.switchLabel}>PD in family?</AppText>
            <Switch
              value={pdFamily}
              onValueChange={setPdFamily}
              trackColor={{ false: Colors.neutral[200], true: Colors.primary[500] }}
              thumbColor={Colors.surface}
            />
          </View>

          {pdFamily && (
            <View style={styles.switchRow}>
              <AppText style={styles.switchLabel}>PD in first-degree relative?</AppText>
              <Switch
                value={pdFirstDegree}
                onValueChange={setPdFirstDegree}
                trackColor={{ false: Colors.neutral[200], true: Colors.primary[500] }}
                thumbColor={Colors.surface}
              />
            </View>
          )}
        </View>

        <Button onPress={handleSave} loading={updateUser.isPending} style={styles.saveButton}>
          <AppText>Save Changes</AppText>
        </Button>
      </ScrollView>

      <AlertModal
        visible={successModalVisible}
        title="Success"
        message="Profile updated successfully."
        actions={[{ label: 'OK', onPress: () => setSuccessModalVisible(false) }]}
        onDismiss={() => setSuccessModalVisible(false)}
      />

      <AlertModal
        visible={errorModalVisible}
        title="Error"
        message="Failed to update profile. Please try again."
        actions={[{ label: 'OK', onPress: () => setErrorModalVisible(false) }]}
        onDismiss={() => setErrorModalVisible(false)}
      />
    </SafeAreaView>
  );
}
