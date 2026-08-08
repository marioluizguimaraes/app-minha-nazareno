import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { diaDoMes, mesAbreviado, diaSemanaEHora } from '@utils/data';
import type { Evento } from '@services/eventosService';

interface EventoCardProps {
  evento: Evento;
  onPress?: () => void;
}

/**
 * Card de evento sobre a imagem, com badge de data (seção 3.4).
 * Usado no carrossel da Home (RF-005) e reaproveitado pela Agenda (Fase 3).
 */
export function EventoCard({ evento, onPress }: EventoCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      <ImagemComFallback uri={evento.imagemUrl} style={styles.card} iconSize={36}>
        {/* Escurece a foto para o texto branco manter contraste (RNF-004). */}
        <View style={styles.scrim} />

        <View style={styles.dateBadge}>
          <Text style={styles.dateDay}>{diaDoMes(evento.dataHora)}</Text>
          <Text style={styles.dateMonth}>{mesAbreviado(evento.dataHora)}</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {evento.titulo}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={14} color={colors.white} />
            <Text style={styles.metaText} numberOfLines={1}>
              {diaSemanaEHora(evento.dataHora)}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={colors.white} />
            <Text style={styles.metaText} numberOfLines={1}>
              {evento.local}
            </Text>
          </View>
        </View>
      </ImagemComFallback>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 280,
    height: 250,
    borderRadius: radius.xl,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 17, 32, 0.45)',
  },
  dateBadge: {
    alignSelf: 'flex-start',
    width: 60,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
  },
  dateDay: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.white,
  },
  dateMonth: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 1,
  },
  info: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.white,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.white,
  },
});
