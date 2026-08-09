/**
 * Escala de espaçamento, raio e tipografia — espelha
 * `app/src/constants/spacing.ts` (app mobile).
 *
 * Assim como em colors.ts, prefira as classes utilitárias do Tailwind
 * (que já seguem esta mesma escala em `rem`) e use estes valores em TS/TSX
 * apenas onde uma classe não se aplica.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

export const fontWeight = {
  light: '300',
  normal: '400',
  medium: '600',
  semibold: '700',
  bold: '800',
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
} as const;
