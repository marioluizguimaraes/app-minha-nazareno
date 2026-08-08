import { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { CategoriaBadge } from './CategoriaBadge';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { dataPorExtenso, diaSemanaEHora } from '@utils/data';
import type { EventoComPresenca } from '@services/eventosService';

interface EventoListaCardProps {
  evento: EventoComPresenca;
  onPress?: () => void;
  /** `agenda` mostra a categoria; `confirmado` mostra o selo de presença. */
  variant?: 'agenda' | 'confirmado';
  /** Ação exibida no rodapé do card (ex: cancelar presença). */
  rodape?: ReactNode;
}

/**
 * Card horizontal de evento: miniatura + título + data e local.
 * Usado na listagem da Agenda (RF-020) e em Meus Eventos (RF-024).
 */
export function EventoListaCard({
  evento,
  onPress,
  variant = 'agenda',
  rodape,
}: EventoListaCardProps) {
  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.topo} activeOpacity={0.8} onPress={onPress}>
        <ImagemComFallback uri={evento.imagemUrl} style={styles.thumb} iconSize={28} />

        <View style={styles.texts}>
          <View style={styles.tituloRow}>
            <Text style={styles.titulo} numberOfLines={1}>
              {evento.titulo}
            </Text>
            {variant === 'agenda' ? (
              <CategoriaBadge categoria={evento.categoria} />
            ) : (
              <View style={styles.confirmadoBadge}>
                <Ionicons name="checkmark-circle" size={16} color={colors.accentOlive} />
                <Text style={styles.confirmadoLabel}>Confirmado</Text>
              </View>
            )}
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText} numberOfLines={1}>
              {variant === 'agenda'
                ? dataPorExtenso(evento.dataHora)
                : diaSemanaEHora(evento.dataHora)}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText} numberOfLines={1}>
              {evento.local}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {rodape && <View style={styles.rodape}>{rodape}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  topo: {
    flexDirection: 'row',
    gap: spacing.lg,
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
  confirmadoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.categoriaCultoBg,
  },
  confirmadoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.categoriaCultoText,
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
  rodape: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
