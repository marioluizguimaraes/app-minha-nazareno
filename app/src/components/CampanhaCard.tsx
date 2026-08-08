import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { ProgressBar } from './ProgressBar';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { formatarMoedaCurta } from '@utils/moeda';
import { diasRestantes } from '@utils/data';
import type { Campanha } from '@services/campanhasService';

interface CampanhaCardProps {
  campanha: Campanha;
  onPress?: () => void;
  /** Data de referência para calcular o prazo restante. */
  agora: Date;
}

/** Card de campanha com imagem, prazo e progresso da meta (RF-040a). */
export function CampanhaCard({ campanha, onPress, agora }: CampanhaCardProps) {
  const progresso = campanha.valorArrecadado / campanha.valorMeta;
  const dias = diasRestantes(campanha.dataEncerramento, agora);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <ImagemComFallback uri={campanha.imagemUrl} style={styles.imagem} iconSize={36}>
        <View style={styles.prazoBadge}>
          <Ionicons name="time-outline" size={14} color={colors.textPrimary} />
          <Text style={styles.prazoText}>
            {dias > 0 ? `Termina em ${dias} dias` : 'Último dia'}
          </Text>
        </View>
      </ImagemComFallback>

      <View style={styles.conteudo}>
        <View style={styles.tituloRow}>
          <Text style={styles.nome} numberOfLines={1}>
            {campanha.nome}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </View>

        <Text style={styles.descricao} numberOfLines={2}>
          {campanha.descricao}
        </Text>

        <View style={styles.progressoRow}>
          <ProgressBar progresso={progresso} style={styles.barra} />
          <Text style={styles.percentual}>{Math.round(progresso * 100)}%</Text>
        </View>

        <View style={styles.valoresRow}>
          <Text style={styles.arrecadado}>
            {formatarMoedaCurta(campanha.valorArrecadado)} arrecadados
          </Text>
          <Text style={styles.meta}>Meta: {formatarMoedaCurta(campanha.valorMeta)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  imagem: {
    height: 150,
    padding: spacing.lg,
    alignItems: 'flex-start',
  },
  prazoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  prazoText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  nome: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  descricao: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  progressoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  barra: {
    flex: 1,
  },
  percentual: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  valoresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  arrecadado: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
