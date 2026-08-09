/**
 * Tokens de cor do Design System — espelham EXATAMENTE
 * `app/src/constants/colors.ts` (app mobile) e o bloco `@theme` de
 * `src/index.css` (utilitários Tailwind).
 *
 * Use este objeto em código TS/TSX que não pode usar classes Tailwind
 * (ex.: cores de série do Recharts, valores passados para bibliotecas de
 * terceiros). Em JSX, prefira as classes utilitárias (`bg-bg-primary`,
 * `text-accent-olive` etc.) geradas a partir do `@theme`.
 *
 * Nenhuma cor deve ser escrita solta no código: sempre referenciar um
 * token daqui ou a classe Tailwind equivalente.
 */

export const colors = {
  // Superfícies
  bgPrimary: '#FBF8F4',
  surfaceCard: '#FFFFFF',
  inputBg: '#FAF8F6',
  iconBg: '#F8EDDE',

  // Texto
  textPrimary: '#111111',
  textSecondary: '#626773',
  textOnDark: '#FFFFFF',

  // Acentos
  accentOlive: '#444512',
  accentDark: '#061120',
  accentGold: '#E3BD76',
  accentNotification: '#9B2C2C',

  // Estruturais
  border: '#E0D8CC',
  stepInactive: '#E2E0E0',
  divider: '#EFEBE4',
  imagemFallbackBg: '#E5E2DC',

  // Badges de categoria de evento
  categoriaCultoBg: '#EDEDDF',
  categoriaCultoText: '#2D3202',
  categoriaJovensBg: '#F9E9D7',
  categoriaJovensText: '#B84D01',
  categoriaGruposBg: '#E5EAF2',
  categoriaGruposText: '#36639C',
  categoriaEspecialBg: '#EAE6EE',
  categoriaEspecialText: '#5D4D8B',

  // Utilitários
  white: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.5)',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof colors;
