import ministeriosMock from '../mocks/ministerios.json';
import escalasMock from '../mocks/escalas.json';
import usuariosMock from '../mocks/usuarios.json';
import type { Pessoa } from './gruposService';

/** Categorias de ministério usadas no filtro da listagem (RF-102). */
export type CategoriaMinisterio = 'louvor' | 'midia' | 'recepcao' | 'infantil' | 'intercessao';

/** Ministério como está armazenado — guarda apenas as chaves estrangeiras. */
interface MinisterioBruto {
  id: string;
  nome: string;
  categoria: CategoriaMinisterio;
  categoriaLabel: string;
  descricao: string;
  imagemUrl: string | null;
  liderId: string;
  liderDesde: number;
  /** Dias da semana ou "eventos" — a formatação é responsabilidade da tela. */
  diasAtuacao: string[];
  oQueVaiFazer: string[];
  aceitaNovosVoluntarios: boolean;
  voluntarioIds: string[];
}

/** Ministério já com as relações resolvidas — é o que as telas consomem. */
export interface Ministerio extends Omit<MinisterioBruto, 'liderId' | 'voluntarioIds'> {
  lider: Pessoa;
  voluntarios: Pessoa[];
  /** Se a pessoa logada já é voluntária (RF-101, RF-104/RF-105). */
  souVoluntario: boolean;
}

export type StatusEscala = 'confirmado' | 'aguardando_confirmacao' | 'indisponivel';

interface EscalaBruta {
  id: string;
  ministerioId: string;
  usuarioId: string;
  dataHora: string;
  funcao: string;
  status: StatusEscala;
}

/** Escala já com o ministério resolvido — é o que a tela de Minha Escalação consome. */
export interface Escala extends EscalaBruta {
  ministerio: Pick<Ministerio, 'id' | 'nome' | 'categoria' | 'categoriaLabel'>;
}

const LATENCIA_SIMULADA_MS = 400;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Enquanto não há backend, inscrições, saídas e confirmações da sessão vivem em memória.
let ministerios: MinisterioBruto[] = [...(ministeriosMock as MinisterioBruto[])];
let escalas: EscalaBruta[] = [...(escalasMock as EscalaBruta[])];
/** Solicitações de "Quero Servir" aguardando aprovação do líder (RF-104). */
let solicitacoesPendentes: { ministerioId: string; usuarioId: string }[] = [];

function resolverPessoa(id: string): Pessoa | undefined {
  return (usuariosMock as Pessoa[]).find((usuario) => usuario.id === id);
}

function comRelacoes(ministerio: MinisterioBruto, usuarioId: string): Ministerio {
  const { liderId, voluntarioIds, ...resto } = ministerio;
  const lider = resolverPessoa(liderId);
  if (!lider) throw new Error(`Líder não encontrado para o ministério ${ministerio.id}.`);

  return {
    ...resto,
    lider,
    voluntarios: voluntarioIds
      .map((id) => resolverPessoa(id))
      .filter((pessoa): pessoa is Pessoa => Boolean(pessoa)),
    souVoluntario: voluntarioIds.includes(usuarioId),
  };
}

/** Todos os ministérios da igreja, com a participação do usuário resolvida (RF-100, RF-101). */
export async function getMinisterios(usuarioId = 'usr_001'): Promise<Ministerio[]> {
  // HOJE: retorna o JSON local
  return ministerios.map((ministerio) => comRelacoes(ministerio, usuarioId));

  // AMANHÃ, quando o backend existir, troca-se só o corpo da função:
  // const response = await fetch('https://api.minhanazareno.com/ministerios');
  // return response.json();
}

export async function getMinisterioPorId(
  id: string,
  usuarioId = 'usr_001',
): Promise<Ministerio | undefined> {
  const ministerio = ministerios.find((item) => item.id === id);
  return ministerio ? comRelacoes(ministerio, usuarioId) : undefined;
}

/** Ministérios em que o usuário já é voluntário — alimenta o card de resumo da listagem. */
export async function getMeusMinisterios(usuarioId = 'usr_001'): Promise<Ministerio[]> {
  const todos = await getMinisterios(usuarioId);
  return todos.filter((ministerio) => ministerio.souVoluntario);
}

/** Se já existe uma solicitação de "Quero Servir" aguardando aprovação para este ministério. */
export function temSolicitacaoPendente(ministerioId: string, usuarioId = 'usr_001'): boolean {
  return solicitacoesPendentes.some(
    (solicitacao) =>
      solicitacao.ministerioId === ministerioId && solicitacao.usuarioId === usuarioId,
  );
}

/** Envio da solicitação "Quero Servir", para aprovação do líder (RF-104). */
export async function solicitarInscricao(
  ministerioId: string,
  usuarioId = 'usr_001',
): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);

  const ministerio = ministerios.find((item) => item.id === ministerioId);
  if (!ministerio) throw new Error('Ministério não encontrado.');
  if (!ministerio.aceitaNovosVoluntarios) {
    throw new Error('Este ministério não está recebendo novos voluntários no momento.');
  }
  if (!temSolicitacaoPendente(ministerioId, usuarioId)) {
    solicitacoesPendentes = [...solicitacoesPendentes, { ministerioId, usuarioId }];
  }
}

/** Saída do ministério — remove a pessoa da lista de voluntários. */
export async function sairDoMinisterio(
  ministerioId: string,
  usuarioId = 'usr_001',
): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);

  ministerios = ministerios.map((ministerio) =>
    ministerio.id === ministerioId
      ? { ...ministerio, voluntarioIds: ministerio.voluntarioIds.filter((id) => id !== usuarioId) }
      : ministerio,
  );
}

function comMinisterioResolvido(escala: EscalaBruta): Escala {
  const ministerio = ministerios.find((item) => item.id === escala.ministerioId);
  if (!ministerio) throw new Error(`Ministério não encontrado para a escala ${escala.id}.`);

  return {
    ...escala,
    ministerio: {
      id: ministerio.id,
      nome: ministerio.nome,
      categoria: ministerio.categoria,
      categoriaLabel: ministerio.categoriaLabel,
    },
  };
}

/**
 * Escalas da pessoa, de todos os ministérios em que ela serve (RF-106).
 * Ordenadas por data — quem consome decide como agrupar/filtrar.
 */
export async function getMinhaEscalacao(usuarioId = 'usr_001'): Promise<Escala[]> {
  const minhas = escalas
    .filter((escala) => escala.usuarioId === usuarioId)
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora));
  return minhas.map(comMinisterioResolvido);
}

/** Próximas escalas de um ministério específico — usado no Detalhe do Ministério (RF-105). */
export async function getProximaEscalaDoMinisterio(
  ministerioId: string,
  usuarioId = 'usr_001',
  referencia = new Date(),
): Promise<Escala | undefined> {
  const minhas = await getMinhaEscalacao(usuarioId);
  return minhas
    .filter((escala) => escala.ministerio.id === ministerioId && new Date(escala.dataHora) >= referencia)
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora))[0];
}

/** Confirmação de disponibilidade para uma escala futura (RF-107). */
export async function confirmarEscala(escalaId: string): Promise<Escala> {
  await aguardar(LATENCIA_SIMULADA_MS);

  escalas = escalas.map((escala) =>
    escala.id === escalaId ? { ...escala, status: 'confirmado' } : escala,
  );

  const atualizada = escalas.find((escala) => escala.id === escalaId);
  if (!atualizada) throw new Error('Escala não encontrada.');
  return comMinisterioResolvido(atualizada);
}

/** Aviso de indisponibilidade para uma escala futura, notificando o líder (RF-107). */
export async function avisarIndisponibilidade(escalaId: string): Promise<Escala> {
  await aguardar(LATENCIA_SIMULADA_MS);

  escalas = escalas.map((escala) =>
    escala.id === escalaId ? { ...escala, status: 'indisponivel' } : escala,
  );

  const atualizada = escalas.find((escala) => escala.id === escalaId);
  if (!atualizada) throw new Error('Escala não encontrada.');
  return comMinisterioResolvido(atualizada);
}
