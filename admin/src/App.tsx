import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '@lib/queryClient';

/**
 * Casca temporária do painel — todas as telas foram removidas
 * propositalmente enquanto os protótipos de UI são refeitos no Figma.
 * Providers de dados (`QueryClientProvider`) e a base do projeto
 * (tokens, mocks, services/api.ts, tipos de auth) seguem prontos para
 * quando as telas voltarem a ser implementadas a partir do design.
 */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-svh items-center justify-center bg-bg-primary px-6 text-center text-text-secondary">
        <p>Painel administrativo — aguardando novos protótipos de tela.</p>
      </div>
    </QueryClientProvider>
  );
}

export default App;
