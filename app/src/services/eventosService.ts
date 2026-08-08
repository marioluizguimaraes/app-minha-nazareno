import eventosMock from '../mocks/eventos.json';
import presencasMock from '../mocks/presencas.json';

/** Categorias de evento usadas no filtro da Agenda (RF-020). */
export type CategoriaEvento = 'culto' | 'jovens' | 'especial' | 'grupos';

/** Períodos do seletor da Agenda (RF-020a). */
export type PeriodoAgenda = 'semana' | 'mes' | 'bimestre' | 'semestre' | 'ano';

export interface Evento {
  id: string;
  titulo: string;
  categoria: CategoriaEvento;
  /** ISO 8601 — a formatação para exibição é responsabilidade da tela. */
  dataHora: string;
  dataHoraFim: string;
  local: string;
  endereco: string;
  imagemUrl: string | null;
  /** Imagem estática do mini-mapa; sem ela, a tela mostra o espaço reservado. */
  mapaUrl: string | null;
  descricao: string;
  confirmados: number;
  /** `null` = sem limite de vagas (RF-022). */
  vagasLimite: number | null;
}

interface Presenca {
  id: string;
  usuarioId: string;
  eventoId: string;
  dataConfirmacao: string;
}

/** Evento com o RSVP do usuário resolvido — é o que as telas consomem. */
export interface EventoComPresenca extends Evento {
  confirmado: boolean;
}

const LATENCIA_SIMULADA_MS = 400;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Enquanto não há backend, as confirmações da sessão vivem em memória. */
let presencas: Presenca[] = [...(presencasMock as Presenca[])];

export async function getEventos(): Promise<Evento[]> {
  // HOJE: retorna o JSON local
  return eventosMock as Evento[];

  // AMANHÃ, quando o backend existir, troca-se só o corpo da função:
  // const response = await fetch('https://api.minhanazareno.com/eventos');
  // return response.json();
}

export async function getEventoPorId(id: string): Promise<EventoComPresenca | undefined> {
  const eventos = await getEventos();
  const evento = eventos.find((item) => item.id === id);
  return evento ? comPresenca(evento) : undefined;
}

function comPresenca(evento: Evento, usuarioId = 'usr_001'): EventoComPresenca {
  return {
    ...evento,
    confirmado: presencas.some(
      (presenca) => presenca.eventoId === evento.id && presenca.usuarioId === usuarioId,
    ),
  };
}

/** Início e fim do intervalo exibido na Agenda, conforme o período (RF-020a). */
export function intervaloDoPeriodo(periodo: PeriodoAgenda, referencia: Date) {
  const inicio = new Date(referencia);
  inicio.setHours(0, 0, 0, 0);
  const fim = new Date(inicio);

  switch (periodo) {
    case 'semana':
      // Semana de domingo a sábado, como na faixa de dias do protótipo.
      inicio.setDate(inicio.getDate() - inicio.getDay());
      fim.setTime(inicio.getTime());
      fim.setDate(inicio.getDate() + 6);
      break;
    case 'mes':
      inicio.setDate(1);
      fim.setTime(inicio.getTime());
      fim.setMonth(inicio.getMonth() + 1);
      fim.setDate(0);
      break;
    case 'bimestre':
      inicio.setDate(1);
      fim.setTime(inicio.getTime());
      fim.setMonth(inicio.getMonth() + 2);
      fim.setDate(0);
      break;
    case 'semestre':
      inicio.setDate(1);
      fim.setTime(inicio.getTime());
      fim.setMonth(inicio.getMonth() + 6);
      fim.setDate(0);
      break;
    case 'ano':
      inicio.setMonth(0, 1);
      fim.setTime(inicio.getTime());
      fim.setFullYear(inicio.getFullYear() + 1);
      fim.setMonth(0, 0);
      break;
  }

  fim.setHours(23, 59, 59, 999);
  return { inicio, fim };
}

/** Avança ou retrocede o período pelas setas do seletor (RF-020a). */
export function deslocarPeriodo(periodo: PeriodoAgenda, referencia: Date, passos: number): Date {
  const nova = new Date(referencia);
  switch (periodo) {
    case 'semana':
      nova.setDate(nova.getDate() + 7 * passos);
      break;
    case 'mes':
      nova.setMonth(nova.getMonth() + passos);
      break;
    case 'bimestre':
      nova.setMonth(nova.getMonth() + 2 * passos);
      break;
    case 'semestre':
      nova.setMonth(nova.getMonth() + 6 * passos);
      break;
    case 'ano':
      nova.setFullYear(nova.getFullYear() + passos);
      break;
  }
  return nova;
}

/** Eventos do intervalo, opcionalmente filtrados por categoria (RF-020). */
export async function getEventosDoPeriodo(opcoes: {
  periodo: PeriodoAgenda;
  referencia: Date;
  categoria?: CategoriaEvento | null;
}): Promise<EventoComPresenca[]> {
  const { inicio, fim } = intervaloDoPeriodo(opcoes.periodo, opcoes.referencia);
  const eventos = await getEventos();

  return eventos
    .filter((evento) => {
      const data = new Date(evento.dataHora);
      const noIntervalo = data >= inicio && data <= fim;
      const naCategoria = !opcoes.categoria || evento.categoria === opcoes.categoria;
      return noIntervalo && naCategoria;
    })
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora))
    .map((evento) => comPresenca(evento));
}

/** Próximos eventos ordenados por data — usado no carrossel da Home (RF-005). */
export async function getProximosEventos(limite?: number): Promise<Evento[]> {
  const eventos = await getEventos();
  const ordenados = [...eventos].sort((a, b) => a.dataHora.localeCompare(b.dataHora));
  return limite ? ordenados.slice(0, limite) : ordenados;
}

/** Dias do intervalo que possuem evento — alimenta os dots da faixa (RF-020c). */
export async function getDiasComEvento(inicio: Date, fim: Date): Promise<Set<string>> {
  const eventos = await getEventos();
  const dias = new Set<string>();
  eventos.forEach((evento) => {
    const data = new Date(evento.dataHora);
    if (data >= inicio && data <= fim) dias.add(data.toDateString());
  });
  return dias;
}

/** Confirmação de presença / RSVP (RF-021). */
export async function confirmarPresenca(
  eventoId: string,
  usuarioId = 'usr_001',
): Promise<EventoComPresenca> {
  await aguardar(LATENCIA_SIMULADA_MS);

  const evento = (await getEventos()).find((item) => item.id === eventoId);
  if (!evento) throw new Error('Evento não encontrado.');

  const jaConfirmado = presencas.some((p) => p.eventoId === eventoId && p.usuarioId === usuarioId);

  // RF-022: respeitar o limite de vagas, quando houver.
  if (!jaConfirmado && evento.vagasLimite !== null && evento.confirmados >= evento.vagasLimite) {
    throw new Error('As vagas para este evento se esgotaram.');
  }

  if (!jaConfirmado) {
    presencas = [
      ...presencas,
      {
        id: `prs_${eventoId}_${usuarioId}`,
        usuarioId,
        eventoId,
        dataConfirmacao: new Date().toISOString(),
      },
    ];
  }

  return comPresenca(evento, usuarioId);
}

/** Cancelamento da confirmação (RF-024). */
export async function cancelarPresenca(
  eventoId: string,
  usuarioId = 'usr_001',
): Promise<EventoComPresenca> {
  await aguardar(LATENCIA_SIMULADA_MS);

  presencas = presencas.filter((p) => !(p.eventoId === eventoId && p.usuarioId === usuarioId));

  const evento = (await getEventos()).find((item) => item.id === eventoId);
  if (!evento) throw new Error('Evento não encontrado.');
  return comPresenca(evento, usuarioId);
}

/**
 * Eventos com presença confirmada, separados por já terem acontecido ou não
 * — alimenta o segmented control de "Meus Eventos" (RF-024).
 */
export async function getMeusEventos(
  usuarioId: string,
  agora: Date,
): Promise<{ proximos: EventoComPresenca[]; realizados: EventoComPresenca[] }> {
  const eventos = await getEventos();
  const meus = eventos
    .filter((evento) =>
      presencas.some((p) => p.eventoId === evento.id && p.usuarioId === usuarioId),
    )
    .map((evento) => comPresenca(evento, usuarioId));

  const proximos = meus
    .filter((evento) => new Date(evento.dataHoraFim) >= agora)
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora));

  const realizados = meus
    .filter((evento) => new Date(evento.dataHoraFim) < agora)
    .sort((a, b) => b.dataHora.localeCompare(a.dataHora));

  return { proximos, realizados };
}
