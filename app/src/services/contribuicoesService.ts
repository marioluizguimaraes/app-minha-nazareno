import contribuicoesMock from '../mocks/contribuicoes.json';
import { getCampanhaPorId, type Campanha } from './campanhasService';

export type TipoContribuicao = 'dizimo' | 'oferta' | 'campanha' | 'missoes';
export type MetodoPagamento = 'pix' | 'cartao';
export type StatusContribuicao = 'confirmado' | 'pendente' | 'expirado';

/** Contribuição como está armazenada — guarda apenas a chave estrangeira. */
interface ContribuicaoBruta {
  id: string;
  usuarioId: string;
  tipo: TipoContribuicao;
  campanhaId: string | null;
  /** Número puro — a formatação de moeda é responsabilidade da tela. */
  valor: number;
  metodo: MetodoPagamento;
  status: StatusContribuicao;
  /** ISO 8601. */
  dataHora: string;
  codigoTransacao: string;
}

/** Contribuição já com a campanha resolvida — é o que as telas consomem. */
export interface Contribuicao extends Omit<ContribuicaoBruta, 'campanhaId'> {
  campanha: Campanha | null;
}

/** Cobrança Pix aberta, antes da confirmação do pagamento (RF-042). */
export interface CobrancaPix {
  id: string;
  /** Payload do BR Code — o mesmo conteúdo do QR e do "copia e cola". */
  codigoPix: string;
  expiraEmSegundos: number;
}

/** Validade do código Pix (RF-042 / RNF-003). */
const SEGUNDOS_ATE_EXPIRAR = 10 * 60;

const LATENCIA_SIMULADA_MS = 600;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Enquanto não há backend, as contribuições criadas vivem em memória. */
let criadasNaSessao: ContribuicaoBruta[] = [];

/** Cobranças abertas, aguardando confirmação. */
const cobrancasAbertas = new Map<string, Omit<ContribuicaoBruta, 'status'>>();

function gerarCodigo(tamanho: number) {
  const alfabeto = 'ABCDEF0123456789';
  return Array.from({ length: tamanho }, () =>
    alfabeto.charAt(Math.floor(Math.random() * alfabeto.length)),
  ).join('');
}

/** Resolve a chave estrangeira `campanhaId` → registro de campanha. */
async function resolverCampanha(bruta: ContribuicaoBruta): Promise<Contribuicao> {
  const { campanhaId, ...resto } = bruta;
  const campanha = campanhaId ? ((await getCampanhaPorId(campanhaId)) ?? null) : null;
  return { ...resto, campanha };
}

async function getTodasBrutas(usuarioId: string): Promise<ContribuicaoBruta[]> {
  const historico = contribuicoesMock as ContribuicaoBruta[];
  return [...criadasNaSessao, ...historico].filter(
    (contribuicao) => contribuicao.usuarioId === usuarioId,
  );
}

/** Histórico de contribuições, mais recentes primeiro (RF-045). */
export async function getContribuicoes(usuarioId: string): Promise<Contribuicao[]> {
  const brutas = await getTodasBrutas(usuarioId);
  const ordenadas = [...brutas].sort((a, b) => b.dataHora.localeCompare(a.dataHora));
  return Promise.all(ordenadas.map(resolverCampanha));
}

/** Totais do card de resumo navy: no ano e no mês corrente (RF-045). */
export async function getTotais(
  usuarioId: string,
  referencia: Date,
): Promise<{ totalAno: number; totalMes: number }> {
  const brutas = await getTodasBrutas(usuarioId);
  const confirmadas = brutas.filter((c) => c.status === 'confirmado');
  const ano = referencia.getFullYear();
  const mes = referencia.getMonth();

  const doAno = confirmadas.filter((c) => new Date(c.dataHora).getFullYear() === ano);
  const doMes = doAno.filter((c) => new Date(c.dataHora).getMonth() === mes);

  const somar = (lista: ContribuicaoBruta[]) =>
    lista.reduce((total, item) => total + item.valor, 0);

  return { totalAno: somar(doAno), totalMes: somar(doMes) };
}

/**
 * Abre uma cobrança Pix (RF-042).
 * Sem gateway, o payload do BR Code é montado localmente apenas para
 * alimentar o QR Code e o "copia e cola" — não é uma cobrança real.
 */
export async function criarCobrancaPix(dados: {
  usuarioId: string;
  tipo: TipoContribuicao;
  campanhaId: string | null;
  valor: number;
}): Promise<CobrancaPix> {
  await aguardar(LATENCIA_SIMULADA_MS);

  if (dados.valor <= 0) {
    throw new Error('Informe um valor maior que zero para continuar.');
  }

  const id = `cob_${gerarCodigo(8)}`;
  cobrancasAbertas.set(id, {
    id: `ctb_${gerarCodigo(6)}`,
    usuarioId: dados.usuarioId,
    tipo: dados.tipo,
    campanhaId: dados.campanhaId,
    valor: dados.valor,
    metodo: 'pix',
    dataHora: new Date().toISOString(),
    codigoTransacao: gerarCodigo(16),
  });

  const valorFormatado = dados.valor.toFixed(2);
  return {
    id,
    codigoPix: `00020126580014BR.GOV.BCB.PIX0136${gerarCodigo(32)}5204000053039865802BR5913IGREJA NAZASUL6009NATAL-RN54${valorFormatado}6304${gerarCodigo(4)}`,
    expiraEmSegundos: SEGUNDOS_ATE_EXPIRAR,
  };
}

/**
 * Confirma o pagamento da cobrança (RF-043).
 * Com backend, viria de webhook/polling; aqui é chamado pela própria tela.
 */
export async function confirmarPagamento(cobrancaId: string): Promise<Contribuicao> {
  await aguardar(LATENCIA_SIMULADA_MS);

  const cobranca = cobrancasAbertas.get(cobrancaId);
  if (!cobranca) {
    throw new Error('Cobrança não encontrada ou já expirada.');
  }

  const confirmada: ContribuicaoBruta = { ...cobranca, status: 'confirmado' };
  criadasNaSessao = [confirmada, ...criadasNaSessao];
  cobrancasAbertas.delete(cobrancaId);

  return resolverCampanha(confirmada);
}

/** Cancela a cobrança sem registrar contribuição. */
export async function cancelarCobranca(cobrancaId: string): Promise<void> {
  cobrancasAbertas.delete(cobrancaId);
}
