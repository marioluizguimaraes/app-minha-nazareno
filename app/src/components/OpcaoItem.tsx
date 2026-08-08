import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface OpcaoItemProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  /** Texto discreto à direita, antes da seta (ex: a versão do app). */
  valor?: string;
  /** Oculta a linha divisória no último item do grupo. */
  ultimo?: boolean;
}

/** Linha de menu com ícone circular bege — usada nas listas do Perfil (RF-093). */
export function OpcaoItem({ label, icon, onPress, valor, ultimo = false }: OpcaoItemProps) {
  return (
    <TouchableOpacity
      style={[styles.row, !ultimo && styles.rowComDivisoria]}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.icon}>
        <Ionicons name={icon} size={20} color={colors.accentOlive} />
      </View>
      <Text style={styles.label}>{label}</Text>
      {valor && <Text style={styles.valor}>{valor}</Text>}
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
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
  label: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  valor: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
