import { ReactNode } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { colors, spacing, radius } from '@constants/index';

interface CardNavyProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Card de resumo navy — seção 3.4 do Design System.
 * Fundo azul-marinho com label dourado e informação principal em branco;
 * usado em contextos financeiros e de destaque.
 */
export function CardNavy({ children, style }: CardNavyProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
});
