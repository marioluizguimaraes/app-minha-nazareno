import { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';
import type { Campanha } from '@services/campanhasService';
import type { TipoContribuicao } from '@services/contribuicoesService';

interface EstadoContribuicao {
  tipo: TipoContribuicao;
  campanha: Campanha | null;
  valor: number;
  recorrente: boolean;
  /** Id da cobrança Pix aberta, entre a tela de Pix e a de confirmação. */
  cobrancaId: string | null;
}

interface ContribuicaoContextValue extends EstadoContribuicao {
  setTipo: (tipo: TipoContribuicao) => void;
  setCampanha: (campanha: Campanha | null) => void;
  setValor: (valor: number) => void;
  setRecorrente: (recorrente: boolean) => void;
  setCobrancaId: (id: string | null) => void;
  /** Zera o fluxo — chamado ao concluir ou cancelar uma contribuição. */
  limpar: () => void;
}

const ESTADO_INICIAL: EstadoContribuicao = {
  tipo: 'dizimo',
  campanha: null,
  valor: 0,
  recorrente: false,
  cobrancaId: null,
};

const ContribuicaoContext = createContext<ContribuicaoContextValue | null>(null);

/**
 * Estado compartilhado do fluxo de contribuição (tipo, campanha, valor).
 *
 * O plano recomenda Context em vez de params de navegação nesta fase: o fluxo
 * tem caminhos diferentes (Dízimo direto ao Pix; Campanha passando por duas
 * telas a mais) e voltar/avançar com params espalhados gera estado inconsistente.
 */
export function ContribuicaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoContribuicao>(ESTADO_INICIAL);

  const setTipo = useCallback((tipo: TipoContribuicao) => {
    setEstado((atual) => ({
      ...atual,
      tipo,
      // Trocar para um tipo que não é campanha descarta a campanha escolhida.
      campanha: tipo === 'campanha' ? atual.campanha : null,
    }));
  }, []);

  const setCampanha = useCallback((campanha: Campanha | null) => {
    setEstado((atual) => ({ ...atual, campanha }));
  }, []);

  const setValor = useCallback((valor: number) => {
    setEstado((atual) => ({ ...atual, valor }));
  }, []);

  const setRecorrente = useCallback((recorrente: boolean) => {
    setEstado((atual) => ({ ...atual, recorrente }));
  }, []);

  const setCobrancaId = useCallback((cobrancaId: string | null) => {
    setEstado((atual) => ({ ...atual, cobrancaId }));
  }, []);

  const limpar = useCallback(() => setEstado(ESTADO_INICIAL), []);

  const value = useMemo(
    () => ({
      ...estado,
      setTipo,
      setCampanha,
      setValor,
      setRecorrente,
      setCobrancaId,
      limpar,
    }),
    [estado, setTipo, setCampanha, setValor, setRecorrente, setCobrancaId, limpar],
  );

  return <ContribuicaoContext.Provider value={value}>{children}</ContribuicaoContext.Provider>;
}

export function useContribuicao() {
  const context = useContext(ContribuicaoContext);
  if (!context) {
    throw new Error('useContribuicao precisa estar dentro de <ContribuicaoProvider>.');
  }
  return context;
}
