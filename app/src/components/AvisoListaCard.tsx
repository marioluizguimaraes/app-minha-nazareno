import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { AvisoCategoriaBadge } from './AvisoCategoriaBadge';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { Aviso } from '@services/avisosService';

interface AvisoListaCardProps {
  aviso: Aviso;
  onPress?: () => void;
}

/**
 * Linha da Listagem de Avisos: thumbnail quadrada + título + resumo +
 * categoria. Diferente do `AvisoItem` (usado na Home, mais compacto e sem
 * badge de categoria) — aqui a listagem tem espaço para o contexto completo.
 */
export function AvisoListaCard({ aviso, onPress }: AvisoListaCardProps) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      <ImagemComFallback uri={aviso.imagemUrl} style={styles.thumb} iconSize={26} />

      <View style={styles.texts}>
        <Text style={styles.titulo} numberOfLines={1}>
          {aviso.titulo}
        </Text>
        <Text style={styles.resumo} numberOfLines={2}>
          {aviso.resumo}
        </Text>
      </View>

      <View style={styles.direita}>
        <AvisoCategoriaBadge categoria={aviso.categoria} />
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
  },
  texts: {
    flex: 1,
    gap: spacing.xs,
  },
  titulo: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  resumo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  direita: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
});
