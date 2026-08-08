import avisosMock from '../mocks/avisos.json';

/** As 2 categorias reais do aviso — "Urgente" é um recorte por `urgente`, não uma terceira categoria. */
export type CategoriaAviso = 'campanhas' | 'institucional';

export interface ContatoAviso {
  label: string;
  telefone: string;
  horarioAtendimento: string;
}

export interface Aviso {
  id: string;
  titulo: string;
  categoria: CategoriaAviso;
  urgente: boolean;
  resumo: string;
  conteudo: string;
  imagemUrl: string | null;
  /** ISO 8601 — a formatação para exibição é responsabilidade da tela. */
  dataPublicacao: string;
  /** ISO 8601 (só data). `null` quando o aviso não tem prazo. */
  prazoLimite: string | null;
  localEvento: string | null;
  /** ISO 8601. `null` quando o aviso não se refere a um horário específico. */
  dataHoraEvento: string | null;
  contato: ContatoAviso | null;
  /** Call-to-action do detalhe (RF-071), ex: "Quero me Inscrever". `null` = sem CTA. */
  cta: { label: string } | null;
}

export async function getAvisos(): Promise<Aviso[]> {
  // HOJE: retorna o JSON local
  return avisosMock as Aviso[];
}

export async function getAvisoPorId(id: string): Promise<Aviso | undefined> {
  const avisos = await getAvisos();
  return avisos.find((aviso) => aviso.id === id);
}

/** Avisos ativos, urgentes primeiro e depois por data de publicação (RF-070). */
export async function getAvisosOrdenados(): Promise<Aviso[]> {
  const avisos = await getAvisos();
  return [...avisos].sort((a, b) => {
    if (a.urgente !== b.urgente) return a.urgente ? -1 : 1;
    return b.dataPublicacao.localeCompare(a.dataPublicacao);
  });
}

/** Avisos mais recentes primeiro, urgentes no topo — usado na Home (RF-006). */
export async function getAvisosRecentes(limite?: number): Promise<Aviso[]> {
  const ordenados = await getAvisosOrdenados();
  return limite ? ordenados.slice(0, limite) : ordenados;
}

/** Aviso de destaque da listagem: o mais recente/urgente (RF-070). */
export async function getAvisoDestaque(): Promise<Aviso | undefined> {
  const ordenados = await getAvisosOrdenados();
  return ordenados[0];
}
