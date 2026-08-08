import { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, spacing, radius } from '@constants/index';

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Card elevado de formulário — seção 3.4 do Design System:
 * fundo branco, cantos grandes (~24px), sombra suave.
 */
export function Card({ children, style }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl + spacing.sm, // ~24
    padding: spacing.xl,
    gap: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
