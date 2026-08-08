import devocionaisMock from '../mocks/devocionais.json';
import seriesMock from '../mocks/series-estudo.json';
import pregacoesMock from '../mocks/pregacoes.json';
import usuariosMock from '../mocks/usuarios.json';
import favoritosMock from '../mocks/favoritos.json';
import progressoMock from '../mocks/progresso-estudos.json';

/** Tipos de conteúdo favoritável (RF-054). */
export type TipoConteudo = 'devocional' | 'serie' | 'pregacao';

/** Bloco de texto — o corpo intercala parágrafos, subtítulos e citações. */
export interface BlocoTexto {
  tipo: 'paragrafo' | 'subtitulo' | 'citacao';
  texto: string;
  referencia?: string;
}

export interface Devocional {
  id: string;
  titulo: string;
  categoria: string;
  tempoLeituraMin: number;
  /** ISO 8601 (só data). */
  dataPublicacao: string;
  versiculoTexto: string;
  versiculoReferencia: string;
  imagemUrl: string | null;
  audioUrl: string | null;
  audioDuracaoSegundos: number;
  corpo: BlocoTexto[];
  paraRefletir: string;
  /** Resolvidos a partir do estado do usuário. */
  favorito: boolean;
  concluido: boolean;
}

export interface Capitulo {
  numero: number;
  titulo: string;
  tempoLeituraMin: number;
  /** `concluido` | `atual` | `bloqueado` — os 3 estados do protótipo. */
  estado: 'concluido' | 'atual' | 'bloqueado';
}

export interface Serie {
  id: string;
  titulo: string;
  descricao: string;
  imagemUrl: string | null;
  capitulos: Capitulo[];
  totalCapitulos: number;
  capitulosConcluidos: number;
  /** 0 a 1. */
  progresso: number;
  status: 'naoIniciada' | 'emAndamento' | 'concluida';
  favorito: boolean;
}

export interface Pregador {
  id: string;
  nome: string;
  titulo: string | null;
  fotoUrl: string | null;
  /** "Pastor Marcos Silva" — título e nome já combinados para exibição. */
  nomeCompleto: string;
}

export interface Pregacao {
  id: string;
  titulo: string;
  pregador: Pregador | null;
  /** ISO 8601 (só data). */
  dataPregacao: string;
  contexto: string;
  tags: string[];
  tempoLeituraMin: number;
  passagemBase: string;
  passagens: string[];
  videoUrl: string | null;
  videoDuracaoSegundos: number | null;
  thumbnailUrl: string | null;
  corpo: BlocoTexto[];
  paraRefletir: string;
  favorito: boolean;
  lida: boolean;
}

/** Item da lista mista de favoritos (RF-054). */
export type ItemFavorito =
  | { tipo: 'devocional'; item: Devocional }
  | { tipo: 'serie'; item: Serie }
  | { tipo: 'pregacao'; item: Pregacao };

interface Favorito {
  id: string;
  usuarioId: string;
  tipo: TipoConteudo;
  itemId: string;
}

interface Progresso {
  id: string;
  usuarioId: string;
  tipo: TipoConteudo;
  itemId: string;
  capitulosConcluidos?: number;
  concluido?: boolean;
}

const USUARIO_PADRAO = 'usr_001';

/** Sem backend, favoritos e progresso da sessão vivem em memória. */
let favoritos: Favorito[] = [...(favoritosMock as Favorito[])];
let progresso: Progresso[] = [...(progressoMock as Progresso[])];

function ehFavorito(tipo: TipoConteudo, itemId: string, usuarioId = USUARIO_PADRAO) {
  return favoritos.some((f) => f.tipo === tipo && f.itemId === itemId && f.usuarioId === usuarioId);
}

function progressoDe(tipo: TipoConteudo, itemId: string, usuarioId = USUARIO_PADRAO) {
  return progresso.find((p) => p.tipo === tipo && p.itemId === itemId && p.usuarioId === usuarioId);
}

// ---------------------------------------------------------------- devocionais

function montarDevocional(bruto: (typeof devocionaisMock)[number]): Devocional {
  return {
    ...(bruto as Omit<Devocional, 'favorito' | 'concluido'>),
    favorito: ehFavorito('devocional', bruto.id),
    concluido: Boolean(progressoDe('devocional', bruto.id)?.concluido),
  };
}

export async function getDevocionais(): Promise<Devocional[]> {
  // HOJE: retorna o JSON local
  return devocionaisMock
    .map(montarDevocional)
    .sort((a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao));
}

/** Card de destaque "Devocional de Hoje" (RF-050). */
export async function getDevocionalDeHoje(): Promise<Devocional> {
  const lista = await getDevocionais();
  return lista[0];
}

/** Lista de "Estudos Recentes", excluindo o devocional em destaque (RF-050). */
export async function getDevocionaisRecentes(limite = 4): Promise<Devocional[]> {
  const lista = await getDevocionais();
  return lista.slice(1, 1 + limite);
}

export async function getDevocionalPorId(id: string): Promise<Devocional | undefined> {
  const lista = await getDevocionais();
  return lista.find((item) => item.id === id);
}

// --------------------------------------------------------------------- séries

function montarSerie(bruta: (typeof seriesMock)[number]): Serie {
  const concluidos = progressoDe('serie', bruta.id)?.capitulosConcluidos ?? 0;
  const total = bruta.capitulos.length;

  const capitulos: Capitulo[] = bruta.capitulos.map((capitulo) => ({
    ...capitulo,
    estado:
      capitulo.numero <= concluidos
        ? 'concluido'
        : capitulo.numero === concluidos + 1
          ? 'atual'
          : 'bloqueado',
  }));

  return {
    id: bruta.id,
    titulo: bruta.titulo,
    descricao: bruta.descricao,
    imagemUrl: bruta.imagemUrl,
    capitulos,
    totalCapitulos: total,
    capitulosConcluidos: concluidos,
    progresso: total === 0 ? 0 : concluidos / total,
    status: concluidos === 0 ? 'naoIniciada' : concluidos >= total ? 'concluida' : 'emAndamento',
    favorito: ehFavorito('serie', bruta.id),
  };
}

export async function getSeries(): Promise<Serie[]> {
  // HOJE: retorna o JSON local
  return seriesMock.map(montarSerie);
}

/** Séries em destaque na aba Devocionais: as que já foram iniciadas (RF-050). */
export async function getSeriesEmDestaque(limite = 4): Promise<Serie[]> {
  const series = await getSeries();
  return series.filter((serie) => serie.status === 'emAndamento').slice(0, limite);
}

export async function getSeriePorId(id: string): Promise<Serie | undefined> {
  const series = await getSeries();
  return series.find((serie) => serie.id === id);
}

/** Marca o capítulo como concluído, liberando o próximo (RF-050a). */
export async function concluirCapitulo(serieId: string, numero: number): Promise<Serie> {
  const registro = progressoDe('serie', serieId);
  const atual = registro?.capitulosConcluidos ?? 0;
  const novos = Math.max(atual, numero);

  progresso = registro
    ? progresso.map((p) => (p === registro ? { ...p, capitulosConcluidos: novos } : p))
    : [
        ...progresso,
        {
          id: `prg_${serieId}`,
          usuarioId: USUARIO_PADRAO,
          tipo: 'serie',
          itemId: serieId,
          capitulosConcluidos: novos,
        },
      ];

  const serie = await getSeriePorId(serieId);
  if (!serie) throw new Error('Série não encontrada.');
  return serie;
}

// ------------------------------------------------------------------ pregações

function resolverPregador(pregadorId: string): Pregador | null {
  const bruto = usuariosMock.find((usuario) => usuario.id === pregadorId);
  if (!bruto) return null;
  const titulo = (bruto as { titulo?: string | null }).titulo ?? null;
  return {
    id: bruto.id,
    nome: bruto.nome,
    titulo,
    fotoUrl: bruto.fotoUrl,
    nomeCompleto: titulo ? `${titulo} ${bruto.nome}` : bruto.nome,
  };
}

function montarPregacao(bruta: (typeof pregacoesMock)[number]): Pregacao {
  const { pregadorId, ...resto } = bruta;
  return {
    ...(resto as Omit<Pregacao, 'pregador' | 'favorito' | 'lida'>),
    pregador: resolverPregador(pregadorId),
    favorito: ehFavorito('pregacao', bruta.id),
    lida: Boolean(progressoDe('pregacao', bruta.id)?.concluido),
  };
}

export type OrdenacaoPregacao = 'recentes' | 'pregador' | 'serie' | 'data';

/** Listagem texto-primeiro, com busca e ordenação (RF-052). */
export async function getPregacoes(opcoes?: {
  busca?: string;
  ordenacao?: OrdenacaoPregacao;
}): Promise<Pregacao[]> {
  let lista = pregacoesMock.map(montarPregacao);

  const busca = opcoes?.busca?.trim().toLowerCase();
  if (busca) {
    lista = lista.filter(
      (pregacao) =>
        pregacao.titulo.toLowerCase().includes(busca) ||
        (pregacao.pregador?.nomeCompleto.toLowerCase().includes(busca) ?? false),
    );
  }

  switch (opcoes?.ordenacao) {
    case 'pregador':
      return lista.sort((a, b) => (a.pregador?.nome ?? '').localeCompare(b.pregador?.nome ?? ''));
    case 'serie':
      return lista.sort((a, b) => a.contexto.localeCompare(b.contexto));
    default:
      // `recentes` e `data` ordenam pela data da pregação, mais nova primeiro.
      return lista.sort((a, b) => b.dataPregacao.localeCompare(a.dataPregacao));
  }
}

export async function getPregacaoPorId(id: string): Promise<Pregacao | undefined> {
  const lista = await getPregacoes();
  return lista.find((pregacao) => pregacao.id === id);
}

// ------------------------------------------------------- favoritos e progresso

/** Alterna o favorito e devolve o novo estado (RF-054). */
export async function alternarFavorito(
  tipo: TipoConteudo,
  itemId: string,
  usuarioId = USUARIO_PADRAO,
): Promise<boolean> {
  if (ehFavorito(tipo, itemId, usuarioId)) {
    favoritos = favoritos.filter(
      (f) => !(f.tipo === tipo && f.itemId === itemId && f.usuarioId === usuarioId),
    );
    return false;
  }

  favoritos = [...favoritos, { id: `fav_${tipo}_${itemId}`, usuarioId, tipo, itemId }];
  return true;
}

/**
 * Lista mista de favoritos, opcionalmente filtrada por tipo (RF-054).
 * A ordem segue a de favoritação, para o item recém-marcado aparecer no fim.
 */
export async function getFavoritos(tipo?: TipoConteudo | null): Promise<ItemFavorito[]> {
  const [devocionais, series, pregacoes] = await Promise.all([
    getDevocionais(),
    getSeries(),
    getPregacoes(),
  ]);

  const itens: ItemFavorito[] = [];

  favoritos
    .filter((favorito) => favorito.usuarioId === USUARIO_PADRAO)
    .filter((favorito) => !tipo || favorito.tipo === tipo)
    .forEach((favorito) => {
      if (favorito.tipo === 'devocional') {
        const item = devocionais.find((d) => d.id === favorito.itemId);
        if (item) itens.push({ tipo: 'devocional', item });
      } else if (favorito.tipo === 'serie') {
        const item = series.find((s) => s.id === favorito.itemId);
        if (item) itens.push({ tipo: 'serie', item });
      } else {
        const item = pregacoes.find((p) => p.id === favorito.itemId);
        if (item) itens.push({ tipo: 'pregacao', item });
      }
    });

  return itens;
}

/** "Marcar como Concluído" (RF-051) e "Marcar como Lida" (RF-052). */
export async function marcarComoConcluido(
  tipo: 'devocional' | 'pregacao',
  itemId: string,
  usuarioId = USUARIO_PADRAO,
): Promise<boolean> {
  const registro = progressoDe(tipo, itemId, usuarioId);
  const novoValor = !registro?.concluido;

  progresso = registro
    ? progresso.map((p) => (p === registro ? { ...p, concluido: novoValor } : p))
    : [
        ...progresso,
        { id: `prg_${tipo}_${itemId}`, usuarioId, tipo, itemId, concluido: novoValor },
      ];

  return novoValor;
}
