import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius } from '@constants/index';

interface BrandBadgeProps {
  /** Lado do badge em dp. Padrão 32, o selo de marca da seção 3.3. */
  size?: number;
  /** `selo` = quadrado arredondado (telas internas); `logo` = círculo (Login/Splash). */
  variant?: 'selo' | 'logo';
}

/**
 * Selo de marca — seção 3.3 do Design System.
 *
 * A logo real da Nazasul (cruz branca com chama em degradê sobre navy) ainda
 * não foi disponibilizada; por isso usamos o ícone de cruz como placeholder,
 * conforme previsto na Fase 0 do plano. Quando o arquivo real chegar, basta
 * trocar o conteúdo deste componente — todas as telas atualizam de uma vez.
 */
export function BrandBadge({ size = 32, variant = 'selo' }: BrandBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: variant === 'logo' ? size / 2 : size * 0.28,
        },
      ]}
    >
      <MaterialCommunityIcons name="cross" size={size * 0.55} color={colors.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
});
