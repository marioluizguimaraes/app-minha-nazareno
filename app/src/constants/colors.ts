/**
 * Tokens de cor do Design System — seção 3.1 do documento de requisitos.
 *
 * Os valores foram amostrados diretamente dos protótipos em
 * docs/telas-prototipação/, e não estimados. Nenhuma cor deve ser
 * escrita direto nas telas: sempre referenciar um token daqui.
 */

export const colors = {
  // Superfícies
  bgPrimary: '#FBF8F4', // fundo geral do app (off-white/creme quente)
  surfaceCard: '#FFFFFF', // fundo de cards
  inputBg: '#FAF8F6', // fundo dos campos de formulário
  iconBg: '#F8EDDE', // fundo dos ícones circulares (bege claro)

  // Texto
  textPrimary: '#111111', // títulos e textos principais
  textSecondary: '#626773', // subtítulos e descrições
  textOnDark: '#FFFFFF', // texto sobre navy/oliva

  // Acentos
  accentOlive: '#444512', // cor de ação principal (botões, itens ativos)
  accentDark: '#061120', // cards de destaque/resumo (navy)
  accentGold: '#E3BD76', // destaques sobre fundo navy
  accentNotification: '#9B2C2C', // badge de notificação/urgência

  // Estruturais
  border: '#E0D8CC',
  stepInactive: '#E2E0E0',
  divider: '#EFEBE4',

  // Espaço reservado de imagem (quando o dado ainda não tem `imagemUrl`)
  imagemFallbackBg: '#E5E2DC',

  // Badges de categoria de evento (amostrados do protótipo da Agenda)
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
};

export type ColorKey = keyof typeof colors;
