import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface StepIndicatorProps {
  /** Rótulos das etapas, na ordem. */
  steps: string[];
  /** Índice (base 0) da etapa atual. Etapas anteriores aparecem com check. */
  currentStep: number;
}

/**
 * Indicador de progresso em etapas — seção 3.4 do Design System.
 * Usado no fluxo de Cadastro (Dados → Contato → Segurança).
 */
export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isActive = index === currentStep;
        const isFilled = isDone || isActive;

        return (
          <View key={step} style={styles.item}>
            <View style={[styles.bar, isFilled ? styles.barFilled : styles.barEmpty]}>
              {isDone && <Ionicons name="checkmark" size={12} color={colors.textOnDark} />}
            </View>
            <Text style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}>
              {step}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  bar: {
    width: '100%',
    height: 9,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barFilled: {
    backgroundColor: colors.accentOlive,
  },
  barEmpty: {
    backgroundColor: colors.stepInactive,
  },
  label: {
    fontSize: fontSize.sm,
  },
  labelActive: {
    color: colors.accentOlive,
    fontWeight: '700',
  },
  labelIdle: {
    color: colors.textSecondary,
  },
});
