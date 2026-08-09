import { Text, View, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { CategoriaMinisterio } from '@services/ministeriosService';

/**
 * Cores por categoria de ministério — reaproveita os tokens já amostrados
 * para categoria de evento (seção 3.1), já que ambos são "pills" de
 * classificação com o mesmo papel visual no Design System.
 */
export const MINISTERIO_CATEGORIAS: Record<
  CategoriaMinisterio,
  { bg: string; text: string }
> = {
  louvor: { bg: colors.categoriaCultoBg, text: colors.categoriaCultoText },
  midia: { bg: colors.categoriaGruposBg, text: colors.categoriaGruposText },
  recepcao: { bg: colors.categoriaJovensBg, text: colors.categoriaJovensText },
  infantil: { bg: colors.categoriaEspecialBg, text: colors.categoriaEspecialText },
  intercessao: { bg: colors.categoriaCultoBg, text: colors.categoriaCultoText },
};

interface MinisterioCategoriaBadgeProps {
  categoria: CategoriaMinisterio;
  label: string;
}

/** Pill colorida que identifica a categoria do ministério (usada na Escalação). */
export function MinisterioCategoriaBadge({ categoria, label }: MinisterioCategoriaBadgeProps) {
  const { bg, text } = MINISTERIO_CATEGORIAS[categoria];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
