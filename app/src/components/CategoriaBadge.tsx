import { Text, View, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { CategoriaEvento } from '@services/eventosService';

/** Rótulo e cores por categoria — valores amostrados do protótipo da Agenda. */
export const CATEGORIAS: Record<
  CategoriaEvento,
  { label: string; plural: string; bg: string; text: string }
> = {
  culto: {
    label: 'Cultos',
    plural: 'Cultos',
    bg: colors.categoriaCultoBg,
    text: colors.categoriaCultoText,
  },
  jovens: {
    label: 'Jovens',
    plural: 'Jovens',
    bg: colors.categoriaJovensBg,
    text: colors.categoriaJovensText,
  },
  especial: {
    label: 'Especiais',
    plural: 'Especiais',
    bg: colors.categoriaEspecialBg,
    text: colors.categoriaEspecialText,
  },
  grupos: {
    label: 'Grupos',
    plural: 'Grupos',
    bg: colors.categoriaGruposBg,
    text: colors.categoriaGruposText,
  },
};

interface CategoriaBadgeProps {
  categoria: CategoriaEvento;
}

/** Pill colorida que identifica a categoria do evento (RF-020). */
export function CategoriaBadge({ categoria }: CategoriaBadgeProps) {
  const { label, bg, text } = CATEGORIAS[categoria];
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
