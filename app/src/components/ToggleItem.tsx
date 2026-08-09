import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Toggle } from './Toggle';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface ToggleItemProps {
  label: string;
  descricao: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onValueChange: (valor: boolean) => void;
  /** Oculta a linha divisória no último item do grupo. */
  ultimo?: boolean;
}

/**
 * Linha de preferência com ícone circular, título/descrição e um `Toggle`
 * à direita — usada nas Preferências de Notificação (RF-073).
 */
export function ToggleItem({
  label,
  descricao,
  icon,
  value,
  onValueChange,
  ultimo = false,
}: ToggleItemProps) {
  return (
    <View style={[styles.row, !ultimo && styles.rowComDivisoria]}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={20} color={colors.accentOlive} />
      </View>
      <View style={styles.textos}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.descricao}>{descricao}</Text>
      </View>
      <Toggle value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  rowComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  descricao: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
