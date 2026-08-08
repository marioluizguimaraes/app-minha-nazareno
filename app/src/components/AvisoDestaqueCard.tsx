import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { diaEMesPorExtenso } from '@utils/data';
import type { Aviso } from '@services/avisosService';

interface AvisoDestaqueCardProps {
  aviso: Aviso;
  onPress?: () => void;
}

/** Card de destaque maior para o aviso mais recente/urgente (RF-070). */
export function AvisoDestaqueCard({ aviso, onPress }: AvisoDestaqueCardProps) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>
      <ImagemComFallback uri={aviso.imagemUrl} style={styles.imagem} iconSize={40}>
        {aviso.urgente && (
          <View style={styles.urgenteBadge}>
            <Text style={styles.urgenteLabel}>URGENTE</Text>
          </View>
        )}
      </ImagemComFallback>

      <View style={styles.conteudo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {aviso.titulo}
        </Text>
        <Text style={styles.resumo} numberOfLines={2}>
          {aviso.resumo}
        </Text>

        {aviso.prazoLimite && (
          <View style={styles.prazoRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.prazoTexto}>Até {diaEMesPorExtenso(aviso.prazoLimite)}</Text>
          </View>
        )}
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
    height: 200,
    padding: spacing.lg,
    alignItems: 'flex-start',
  },
  urgenteBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.accentNotification,
  },
  urgenteLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.white,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  titulo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  resumo: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  prazoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  prazoTexto: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
