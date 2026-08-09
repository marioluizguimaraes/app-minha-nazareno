import gruposMock from '../mocks/grupos.json';
import usuariosMock from '../mocks/usuarios.json';

/** Faixa etária/público do grupo — alimenta o selo da listagem (RF-030). */
export type FaixaEtaria = 'geral' | 'casais' | 'jovens' | 'mulheres';

/** Pessoa referenciada por outras entidades (líder, membro). */
export interface Pessoa {
  id: string;
  nome: string;
  fotoUrl: string | null;
  papel: string;
}

/** Grupo como está armazenado — guarda apenas as chaves estrangeiras. */
interface GrupoBruto {
  id: string;
  nome: string;
  categoria: string;
  liderIds: string[];
  liderDesde: number;
  /** 0 = domingo … 6 = sábado. A formatação é responsabilidade da tela. */
  diaSemana: number;
  /** "HH:mm" em 24h. */
  horario: string;
  bairro: string;
  endereco: string;
  /** Imagem estática do mini-mapa; sem ela, a tela mostra o espaço reservado. */
  mapaUrl: string | null;
  faixaEtaria: FaixaEtaria;
  imagemUrl: string | null;
  descricao: string;
  aceitaNovosMembros: boolean;
  membroIds: string[];
}

/** Grupo já com as relações resolvidas — é o que as telas consomem. */
export interface Grupo extends Omit<GrupoBruto, 'liderIds' | 'membroIds'> {
  lideres: Pessoa[];
  membros: Pessoa[];
  /** Se a pessoa logada já é membro (RF-031, variante membro). */
  souMembro: boolean;
}

const LATENCIA_SIMULADA_MS = 400;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Enquanto não há backend, solicitações e saídas da sessão vivem em memória.
let grupos: GrupoBruto[] = [...(gruposMock as GrupoBruto[])];
/** Solicitações de "Quero Participar" aguardando aprovação do líder (RF-033). */
let solicitacoesPendentes: { grupoId: string; usuarioId: string }[] = [];

function resolverPessoa(id: string): Pessoa | undefined {
  return (usuariosMock as Pessoa[]).find((usuario) => usuario.id === id);
}

/**
 * Resolve as chaves estrangeiras `liderIds`/`membroIds` → registros de
 * `usuarios`, o mesmo join que a API faria antes de devolver o recurso.
 */
function comRelacoes(grupo: GrupoBruto, usuarioId: string): Grupo {
  const { liderIds, membroIds, ...resto } = grupo;
  return {
    ...resto,
    lideres: liderIds
      .map((id) => resolverPessoa(id))
      .filter((pessoa): pessoa is Pessoa => Boolean(pessoa)),
    membros: membroIds
      .map((id) => resolverPessoa(id))
      .filter((pessoa): pessoa is Pessoa => Boolean(pessoa)),
    souMembro: membroIds.includes(usuarioId),
  };
}

export async function getGrupos(usuarioId = 'usr_001'): Promise<Grupo[]> {
  // HOJE: retorna o JSON local
  return grupos.map((grupo) => comRelacoes(grupo, usuarioId));

  // AMANHÃ, quando o backend existir, troca-se só o corpo da função:
  // const response = await fetch('https://api.minhanazareno.com/grupos');
  // return response.json();
}

export async function getGrupoPorId(id: string, usuarioId = 'usr_001'): Promise<Grupo | undefined> {
  const grupo = grupos.find((item) => item.id === id);
  return grupo ? comRelacoes(grupo, usuarioId) : undefined;
}

/**
 * Grupos em que o usuário está vinculado (RF-032: pode ser mais de um).
 * Alimenta a seção "Meus Grupos" do Perfil (RF-091).
 */
export async function getMeusGrupos(usuarioId: string): Promise<Grupo[]> {
  const todos = await getGrupos(usuarioId);
  return todos.filter((grupo) => grupo.souMembro);
}

/** Se já existe uma solicitação de "Quero Participar" aguardando aprovação para este grupo. */
export function temSolicitacaoPendente(grupoId: string, usuarioId = 'usr_001'): boolean {
  return solicitacoesPendentes.some(
    (solicitacao) => solicitacao.grupoId === grupoId && solicitacao.usuarioId === usuarioId,
  );
}

/** Envio da solicitação "Quero Participar", para aprovação do líder (RF-033). */
export async function solicitarParticipacao(grupoId: string, usuarioId = 'usr_001'): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);

  const grupo = grupos.find((item) => item.id === grupoId);
  if (!grupo) throw new Error('Grupo não encontrado.');
  if (!grupo.aceitaNovosMembros) {
    throw new Error('Este grupo não está recebendo novos membros no momento.');
  }
  if (!temSolicitacaoPendente(grupoId, usuarioId)) {
    solicitacoesPendentes = [...solicitacoesPendentes, { grupoId, usuarioId }];
  }
}

/** Saída do grupo — remove a pessoa da lista de membros. */
export async function sairDoGrupo(grupoId: string, usuarioId = 'usr_001'): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);

  grupos = grupos.map((grupo) =>
    grupo.id === grupoId
      ? { ...grupo, membroIds: grupo.membroIds.filter((id) => id !== usuarioId) }
      : grupo,
  );
}
