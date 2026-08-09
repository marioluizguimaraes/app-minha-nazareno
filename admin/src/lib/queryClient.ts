import { QueryClient } from '@tanstack/react-query';

/**
 * Instância única do TanStack Query. Configuração conservadora: como o
 * painel trabalha com dados de gestão (não real-time), evitamos refetch
 * agressivo em background.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
