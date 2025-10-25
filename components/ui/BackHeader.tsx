import React, { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BackHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children?: ReactNode;
}

export default function BackHeader({ title, subtitle, onBack, children }: BackHeaderProps) {
  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color="#374151" />
      </TouchableOpacity>

      {/* Title & Subtitle */}
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {/* Optional Children (e.g., Progress Bar) */}
      {children && <View style={styles.childrenContainer}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    marginLeft: -8,
    marginBottom: 16,
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  title: {
    marginBottom: 10,
    fontSize: 24,
    color: '#1E3A8A',
  },
  subtitle: {
    marginBottom: 8,
    fontSize: 14,
    color: '#4B5563',
  },
  childrenContainer: {
    marginTop: 8,
  },
});
