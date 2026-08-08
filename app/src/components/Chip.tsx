import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface ChipProps {
  label: string;
  onPress?: () => void;
  ativo?: boolean;
}

/** Pill de filtro ou valor rápido, com estado ativo/inativo — Fase 0. */
export function Chip({ label, onPress, ativo = false }: ChipProps) {
  return (
    <TouchableOpacity
      style={[styles.chip, ativo ? styles.chipAtivo : styles.chipInativo]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
    >
      <Text style={[styles.label, ativo ? styles.labelAtivo : styles.labelInativo]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
  },
  chipAtivo: {
    backgroundColor: colors.accentOlive,
  },
  chipInativo: {
    backgroundColor: colors.iconBg,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  labelAtivo: {
    color: colors.white,
  },
  labelInativo: {
    color: colors.textPrimary,
  },
});
