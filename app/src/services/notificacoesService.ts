import notificacoesMock from '../mocks/notificacoes.json';

export interface Notificacao {
  id: string;
  titulo: string;
  mensagem: string;
  categoria: string;
  /** ISO 8601 — a formatação para exibição é responsabilidade da tela. */
  dataHora: string;
  lida: boolean;
}

export async function getNotificacoes(): Promise<Notificacao[]> {
  // HOJE: retorna o JSON local
  return notificacoesMock as Notificacao[];
}

/** Contador do sino no header da Home (RF-002). */
export async function getQuantidadeNaoLidas(): Promise<number> {
  const notificacoes = await getNotificacoes();
  return notificacoes.filter((notificacao) => !notificacao.lida).length;
}
