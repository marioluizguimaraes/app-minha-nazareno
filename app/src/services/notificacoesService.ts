import notificacoesMock from '../mocks/notificacoes.json';
import preferenciasMock from '../mocks/preferencias-notificacao.json';

/** Categorias usadas tanto na notificação recebida quanto nas preferências (RF-073). */
export type CategoriaNotificacao = 'eventos' | 'avisos' | 'dizimos' | 'grupos' | 'estudos' | 'aoVivo';

/**
 * Tipo de conteúdo referenciado pela notificação — mais específico que a
 * `categoria`, porque uma categoria (ex: "estudos") pode apontar para mais
 * de um tipo de tela (devocional, série ou pregação).
 */
export type TipoConteudoNotificacao =
  | 'evento'
  | 'aviso'
  | 'grupo'
  | 'devocional'
  | 'serie'
  | 'pregacao'
  | 'contribuicao';

export interface Notificacao {
  id: string;
  titulo: string;
  mensagem: string;
  categoria: CategoriaNotificacao;
  /** ISO 8601 — a formatação para exibição é responsabilidade da tela. */
  dataHora: string;
  lida: boolean;
  /** `null` quando a notificação não tem um conteúdo específico para abrir. */
  tipoConteudo: TipoConteudoNotificacao | null;
  /** Chave estrangeira do conteúdo referenciado (ex: `evt_002`, `avs_002`). */
  conteudoId: string | null;
}

export interface PreferenciasNotificacao {
  categorias: Record<CategoriaNotificacao, boolean>;
  canais: {
    push: boolean;
    email: boolean;
  };
}

const LATENCIA_SIMULADA_MS = 400;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Enquanto não há backend, leituras e preferências da sessão vivem em memória.
let notificacoes: Notificacao[] = [...(notificacoesMock as Notificacao[])];
let preferencias: PreferenciasNotificacao = preferenciasMock as PreferenciasNotificacao;

export async function getNotificacoes(): Promise<Notificacao[]> {
  // HOJE: retorna o JSON local
  return [...notificacoes].sort((a, b) => b.dataHora.localeCompare(a.dataHora));

  // AMANHÃ, quando o backend existir, troca-se só o corpo da função:
  // const response = await fetch('https://api.minhanazareno.com/notificacoes');
  // return response.json();
}

/** Contador do sino no header da Home (RF-002). */
export async function getQuantidadeNaoLidas(): Promise<number> {
  const lista = await getNotificacoes();
  return lista.filter((notificacao) => !notificacao.lida).length;
}

/** Marca uma notificação como lida ao ser tocada (RF-072). */
export async function marcarComoLida(id: string): Promise<void> {
  notificacoes = notificacoes.map((notificacao) =>
    notificacao.id === id ? { ...notificacao, lida: true } : notificacao,
  );
}

/** Ação "Marcar todas como lidas" (RF-072). */
export async function marcarTodasComoLidas(): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);
  notificacoes = notificacoes.map((notificacao) => ({ ...notificacao, lida: true }));
}

/** Preferências de notificação por categoria e canal (RF-073). */
export async function getPreferencias(): Promise<PreferenciasNotificacao> {
  await aguardar(LATENCIA_SIMULADA_MS);
  return preferencias;
}

export async function salvarPreferencias(
  novasPreferencias: PreferenciasNotificacao,
): Promise<PreferenciasNotificacao> {
  await aguardar(LATENCIA_SIMULADA_MS);
  preferencias = novasPreferencias;
  return preferencias;
}
