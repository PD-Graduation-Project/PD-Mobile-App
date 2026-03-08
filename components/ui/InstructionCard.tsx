import { View, StyleSheet } from 'react-native';
import AppText from '@/components/ui/AppText';
import { Colors } from '@/constants/Colors';
import { BorderRadius, Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

interface InstructionCardProps {
  number: number;
  title: string;
  description: string;
}

export function InstructionCard({ number, title, description }: InstructionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.number}>
        <AppText style={styles.numberText}>{number}</AppText>
      </View>
      <View style={styles.content}>
        <AppText style={styles.title}>{title}</AppText>
        <AppText style={styles.description}>{description}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  number: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  numberText: {
    ...Typography.bodySmall,
    color: Colors.text.inverse,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  title: {
    ...Typography.label,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  description: {
    ...Typography.bodySmall,
    lineHeight: 20,
  },
});
