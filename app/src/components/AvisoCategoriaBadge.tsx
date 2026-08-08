import { Text, View, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { CategoriaAviso } from '@services/avisosService';

/** Rótulo por categoria — as 2 categorias reais do aviso (RF-070). */
export const CATEGORIAS_AVISO: Record<CategoriaAviso, { label: string; plural: string }> = {
  campanhas: { label: 'Campanha', plural: 'Campanhas' },
  institucional: { label: 'Institucional', plural: 'Institucional' },
};

interface AvisoCategoriaBadgeProps {
  categoria: CategoriaAviso;
}

/** Pill neutra com a categoria do aviso. */
export function AvisoCategoriaBadge({ categoria }: AvisoCategoriaBadgeProps) {
  return (
    <View style={styles.badge}>
      <Text style={styles.label}>{CATEGORIAS_AVISO[categoria].label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  label: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
});
