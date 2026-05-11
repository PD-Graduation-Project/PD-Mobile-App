import { useMemo } from 'react';
import { Modal, View, TouchableOpacity, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';
import AppText from '@/components/ui/AppText';
import { useThemeColors } from '@/constants/Colors';

export interface AlertAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
}

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  actions: AlertAction[];
  onDismiss?: () => void;
}

export default function AlertModal({
  visible,
  title,
  message,
  actions,
  onDismiss,
}: AlertModalProps) {
  const Colors = useThemeColors();

  const handleAction = (action: AlertAction) => {
    if (onDismiss) {
      onDismiss();
    }
    action.onPress();
  };

  const getButtonStyle = (variant?: AlertAction['variant']) => {
    switch (variant) {
      case 'outline':
        return styles.buttonOutline;
      case 'ghost':
        return styles.buttonGhost;
      case 'danger':
        return styles.buttonDanger;
      default:
        return styles.buttonPrimary;
    }
  };

  const getTextStyle = (variant?: AlertAction['variant']) => {
    switch (variant) {
      case 'outline':
        return styles.textOutline;
      case 'ghost':
        return styles.textGhost;
      case 'danger':
        return styles.textDanger;
      default:
        return styles.textPrimary;
    }
  };

  const styles = useMemo(() => StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    content: {
      backgroundColor: Colors.surface,
      borderRadius: 16,
      padding: 24,
      width: '100%',
      maxWidth: 340,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: Colors.text.primary,
    },
    message: {
      fontSize: 15,
      color: Colors.text.secondary,
      marginBottom: 24,
      lineHeight: 22,
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
    },
    button: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPrimary: {
      backgroundColor: Colors.primary[500],
    },
    buttonOutline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: Colors.primary[500],
    },
    buttonGhost: {
      backgroundColor: 'transparent',
    },
    buttonDanger: {
      backgroundColor: Colors.red[500],
    },
    textPrimary: {
      color: Colors.text.inverse,
      fontWeight: '600',
      fontSize: 15,
    },
    textOutline: {
      color: Colors.primary[500],
      fontWeight: '600',
      fontSize: 15,
    },
    textGhost: {
      color: Colors.primary[500],
      fontWeight: '500',
      fontSize: 15,
    },
    textDanger: {
      color: Colors.text.inverse,
      fontWeight: '600',
      fontSize: 15,
    },
  }), [Colors]);

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <AppText style={styles.title}>{title}</AppText>
            {onDismiss && (
              <TouchableOpacity onPress={onDismiss}>
                <X size={20} color={Colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>
          <AppText style={styles.message}>{message}</AppText>
          <View style={styles.actions}>
            {actions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.button, getButtonStyle(action.variant)]}
                onPress={() => handleAction(action)}>
                <AppText style={getTextStyle(action.variant)}>{action.label}</AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
