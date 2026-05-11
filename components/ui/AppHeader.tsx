import { ReactNode, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { router } from 'expo-router';
import { useThemeColors } from '@/constants/Colors';
import { ComponentSize, Spacing } from '@/constants/Spacing';
import AppText from '@/components/ui/AppText';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBackButton?: boolean;
  children?: ReactNode;
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  showBackButton = true,
  children,
}: AppHeaderProps) {
  const Colors = useThemeColors();
  const handleBack = onBack ?? (() => router.back());

  const styles = useMemo(() => StyleSheet.create({
    container: {
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
      backgroundColor: Colors.surface,
      paddingHorizontal: Spacing['2xl'],
      paddingVertical: Spacing.lg,
    },
    backButton: {
      marginLeft: -Spacing.sm,
      marginBottom: Spacing.lg,
      height: ComponentSize.headerBackButton,
      width: ComponentSize.headerBackButton,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ComponentSize.headerBackButton / 2,
    },
    title: {
      marginBottom: Spacing.sm,
      fontSize: 24,
      fontWeight: '600',
      color: Colors.text.primary,
    },
    subtitle: {
      marginBottom: Spacing.xs,
      fontSize: 14,
      color: Colors.neutral[600],
    },
    childrenContainer: {
      marginTop: Spacing.sm,
    },
  }), [Colors]);

  return (
    <View style={styles.container}>
      {showBackButton && (
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <ArrowLeft size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
      )}

      <AppText style={styles.title}>{title}</AppText>
      {subtitle && <AppText style={styles.subtitle}>{subtitle}</AppText>}
      {children && <View style={styles.childrenContainer}>{children}</View>}
    </View>
  );
}
