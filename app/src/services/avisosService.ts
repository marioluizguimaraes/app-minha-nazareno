import avisosMock from '../mocks/avisos.json';

export interface Aviso {
  id: string;
  titulo: string;
  categoria: string;
  resumo: string;
  conteudo: string;
  imagemUrl: string | null;
  /** ISO 8601 — a formatação para exibição é responsabilidade da tela. */
  dataPublicacao: string;
  urgente: boolean;
}

export async function getAvisos(): Promise<Aviso[]> {
  // HOJE: retorna o JSON local
  return avisosMock as Aviso[];
}

export async function getAvisoPorId(id: string): Promise<Aviso | undefined> {
  const avisos = await getAvisos();
  return avisos.find((aviso) => aviso.id === id);
}

/** Avisos mais recentes primeiro, urgentes no topo — usado na Home (RF-006). */
export async function getAvisosRecentes(limite?: number): Promise<Aviso[]> {
  const avisos = await getAvisos();
  const ordenados = [...avisos].sort((a, b) => {
    if (a.urgente !== b.urgente) return a.urgente ? -1 : 1;
    return b.dataPublicacao.localeCompare(a.dataPublicacao);
  });
  return limite ? ordenados.slice(0, limite) : ordenados;
}
