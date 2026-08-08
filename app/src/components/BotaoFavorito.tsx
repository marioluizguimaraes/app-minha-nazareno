import { TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@constants/index';

interface BotaoFavoritoProps {
  favorito: boolean;
  onPress: () => void;
  size?: number;
  /** `circulo` desenha o fundo branco usado sobre imagens e headers. */
  variant?: 'simples' | 'circulo';
  style?: StyleProp<ViewStyle>;
}

/** Coração de favoritar, compartilhado por devocionais, séries e pregações (RF-054). */
export function BotaoFavorito({
  favorito,
  onPress,
  size = 24,
  variant = 'simples',
  style,
}: BotaoFavoritoProps) {
  return (
    <TouchableOpacity
      style={[variant === 'circulo' && styles.circulo, style]}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      accessibilityState={{ selected: favorito }}
    >
      <Ionicons
        name={favorito ? 'heart' : 'heart-outline'}
        size={size}
        color={favorito ? colors.accentOlive : colors.textSecondary}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  circulo: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
