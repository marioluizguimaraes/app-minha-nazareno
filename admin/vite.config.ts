import path from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Mesma convenção de aliases usada em app/tsconfig.json, para manter
    // os dois projetos (mobile e painel admin) consistentes.
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@components': path.resolve(import.meta.dirname, 'src/components'),
      '@layouts': path.resolve(import.meta.dirname, 'src/layouts'),
      '@pages': path.resolve(import.meta.dirname, 'src/pages'),
      '@services': path.resolve(import.meta.dirname, 'src/services'),
      '@mocks': path.resolve(import.meta.dirname, 'src/mocks'),
      '@hooks': path.resolve(import.meta.dirname, 'src/hooks'),
      '@constants': path.resolve(import.meta.dirname, 'src/constants'),
      '@types': path.resolve(import.meta.dirname, 'src/types'),
      '@lib': path.resolve(import.meta.dirname, 'src/lib'),
    },
  },
  server: {
    // Nunca expor o dev server na rede por padrão — evita acesso não
    // intencional de outros dispositivos na mesma rede local.
    host: false,
    strictPort: true,
  },
});
