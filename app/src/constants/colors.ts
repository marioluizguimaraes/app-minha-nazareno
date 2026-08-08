/**
 * Paleta de cores do aplicativo Minha Nazareno
 * Personalize conforme identidade visual da sua igreja
 */

export const colors = {
  // Cores Primárias
  primary: '#1f41bb', // Azul principal
  primaryLight: '#5a6fdc',
  primaryDark: '#0d1d7d',

  // Cores Secundárias
  secondary: '#6c757d', // Cinza
  secondaryLight: '#adb5bd',
  secondaryDark: '#495057',

  // Status
  success: '#28a745',
  successLight: '#d4edda',
  successDark: '#155724',

  danger: '#dc3545',
  dangerLight: '#f8d7da',
  dangerDark: '#721c24',

  warning: '#ffc107',
  warningLight: '#fff3cd',
  warningDark: '#856404',

  info: '#17a2b8',
  infoLight: '#d1ecf1',
  infoDark: '#0c5460',

  // Backgrounds
  background: '#ffffff',
  backgroundSecondary: '#f8f9fa',
  backgroundTertiary: '#e9ecef',

  // Textos
  text: '#212529',
  textSecondary: '#6c757d',
  textTertiary: '#adb5bd',

  // Borders
  border: '#dee2e6',
  borderLight: '#f1f3f5',

  // Especiais
  overlay: 'rgba(0, 0, 0, 0.5)',
  transparent: 'transparent',
};

export type ColorKey = keyof typeof colors;
