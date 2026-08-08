import { useCallback, useState } from 'react';

/**
 * Padroniza o "puxar para atualizar" nas telas que carregam dados de um
 * service. Recebe a mesma função de carregamento já usada no `useEffect`
 * inicial da tela, e devolve o estado para plugar num `RefreshControl`.
 *
 * Uso:
 *   const carregar = useCallback(async () => { ...setState... }, [deps]);
 *   useEffect(() => { carregar(); }, [carregar]);
 *   const { refreshing, onRefresh } = usePullToRefresh(carregar);
 *   <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
 */
export function usePullToRefresh(carregar: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await carregar();
    } finally {
      setRefreshing(false);
    }
  }, [carregar]);

  return { refreshing, onRefresh };
}
