// Flat config (ESLint 9+). A formatação fica por conta do Prettier,
// executado separadamente — o ESLint cuida só das regras de código.
const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: ['node_modules/', 'dist/', '.expo/'],
  },
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
];
