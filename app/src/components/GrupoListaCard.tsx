import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { recorrenciaSemanal } from '@utils/data';
import type { FaixaEtaria, Grupo } from '@services/gruposService';

/** Rótulo do selo de faixa etária/público — amostrado do protótipo da listagem. */
export const FAIXAS_ETARIAS: Record<FaixaEtaria, string> = {
  geral: 'Todas idades',
  casais: 'Casais',
  jovens: 'Jovens',
  mulheres: 'Mulheres',
};

interface GrupoListaCardProps {
  grupo: Grupo;
  onPress?: () => void;
}

/**
 * Card horizontal de pequeno grupo: miniatura + nome + líder, horário e
 * bairro. Usado na listagem de Pequenos Grupos (RF-030).
 */
export function GrupoListaCard({ grupo, onPress }: GrupoListaCardProps) {
  const rotuloLider = grupo.lideres.length > 1 ? 'Líderes' : 'Líder';
  const nomesLideres = grupo.lideres.map((lider) => lider.nome).join(' e ');

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <ImagemComFallback uri={grupo.imagemUrl} style={styles.thumb} iconSize={28} />

      <View style={styles.texts}>
        <View style={styles.tituloRow}>
          <Text style={styles.titulo} numberOfLines={1}>
            {grupo.nome}
          </Text>
          <View style={styles.faixaBadge}>
            <Text style={styles.faixaLabel}>{FAIXAS_ETARIAS[grupo.faixaEtaria]}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {rotuloLider}: {nomesLideres}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {recorrenciaSemanal(grupo.diaSemana, grupo.horario)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {grupo.bairro}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.lg,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: radius.lg,
  },
  texts: {
    flex: 1,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titulo: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  faixaBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  faixaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
