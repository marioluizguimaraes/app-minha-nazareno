import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { diasAtuacaoPorExtenso } from '@utils/data';
import type { Ministerio } from '@services/ministeriosService';

interface MinisterioListaCardProps {
  ministerio: Ministerio;
  onPress?: () => void;
}

/**
 * Card horizontal de ministério: miniatura + nome + líder e dias de atuação.
 * O selo à direita indica se a pessoa já serve aqui (RF-101) ou se o
 * ministério está aceitando novos voluntários (RF-100).
 */
export function MinisterioListaCard({ ministerio, onPress }: MinisterioListaCardProps) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <ImagemComFallback uri={ministerio.imagemUrl} style={styles.thumb} iconSize={28} />

      <View style={styles.texts}>
        <View style={styles.tituloRow}>
          <Text style={styles.titulo} numberOfLines={1}>
            {ministerio.nome}
          </Text>
        </View>

        {ministerio.souVoluntario ? (
          <View style={styles.souVoluntarioBadge}>
            <Ionicons name="checkmark-circle" size={14} color={colors.accentOlive} />
            <Text style={styles.souVoluntarioLabel}>Você serve aqui</Text>
          </View>
        ) : (
          <View style={styles.vagasBadge}>
            <Text style={styles.vagasLabel}>
              {ministerio.aceitaNovosVoluntarios ? 'Vagas abertas' : 'Sem vagas no momento'}
            </Text>
          </View>
        )}

        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            Líder: {ministerio.lider.nome}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.metaText} numberOfLines={1}>
            {diasAtuacaoPorExtenso(ministerio.diasAtuacao)}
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
  },
  titulo: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  souVoluntarioBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.categoriaCultoBg,
  },
  souVoluntarioLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  vagasBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  vagasLabel: {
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
