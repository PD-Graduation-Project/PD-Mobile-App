import { View, Text, StyleSheet } from 'react-native';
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
        <Text style={styles.numberText}>{number}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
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
