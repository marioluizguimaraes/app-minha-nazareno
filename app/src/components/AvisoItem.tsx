import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { Aviso } from '@services/avisosService';

interface AvisoItemProps {
  aviso: Aviso;
  onPress?: () => void;
  /** Oculta a linha divisória no último item da lista. */
  ultimo?: boolean;
}

/**
 * Linha compacta de aviso: thumbnail circular + título + resumo.
 * Usada na Home (RF-006) e reaproveitada pela Listagem de Avisos (Fase 8).
 */
export function AvisoItem({ aviso, onPress, ultimo = false }: AvisoItemProps) {
  return (
    <TouchableOpacity
      style={[styles.row, !ultimo && styles.rowComDivisoria]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <ImagemComFallback uri={aviso.imagemUrl} style={styles.thumb} iconSize={22} />

      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {aviso.titulo}
          </Text>
          {aviso.urgente && <View style={styles.urgentDot} />}
        </View>
        <Text style={styles.resumo} numberOfLines={2}>
          {aviso.resumo}
        </Text>
      </View>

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
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
  },
  texts: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  urgentDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.accentNotification,
  },
  resumo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
