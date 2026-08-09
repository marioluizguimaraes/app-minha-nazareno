/**
 * Formatação de datas.
 *
 * Os mocks guardam datas em ISO 8601 puro (ex: "2026-08-18T19:00:00"), como
 * uma API real devolveria. Toda apresentação ("Sábado • 19h", "18 MAI") é
 * responsabilidade da tela e mora aqui.
 */

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const DIAS_ABREVIADOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const MESES_ABREVIADOS = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
];

/** Número do dia, para o badge de data de evento. Ex: "18". */
export function diaDoMes(iso: string) {
  return String(new Date(iso).getDate()).padStart(2, '0');
}

/** Mês abreviado em maiúsculas, para o badge de data. Ex: "MAI". */
export function mesAbreviado(iso: string) {
  return MESES_ABREVIADOS[new Date(iso).getMonth()];
}

const DIAS_POR_EXTENSO = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

const MESES_POR_EXTENSO = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/** Data curta com mês abreviado. Ex: "03 Ago 2026". */
export function dataPorExtensoCurta(iso: string) {
  const data = new Date(iso);
  const mes = MESES_ABREVIADOS[data.getMonth()];
  const capitalizado = `${mes.charAt(0)}${mes.slice(1).toLowerCase()}`;
  return `${String(data.getDate()).padStart(2, '0')} ${capitalizado} ${data.getFullYear()}`;
}

/** Data por extenso do cabeçalho de pregação. Ex: "03 de Agosto de 2026". */
export function dataLongaPorExtenso(iso: string) {
  const data = new Date(iso);
  return `${String(data.getDate()).padStart(2, '0')} de ${MESES_POR_EXTENSO[data.getMonth()]} de ${data.getFullYear()}`;
}

/**
 * Parseia uma data-only ISO ("2026-08-20", sem horário) como meia-noite
 * local, não UTC — `new Date("2026-08-20")` cairia no dia anterior em
 * fusos negativos como o do Brasil (UTC-3).
 */
function dataLocalDeIsoCurto(isoData: string) {
  const [ano, mes, dia] = isoData.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

/** Prazo sem ano, para textos como "Até 20 de Agosto". Recebe data-only ISO. */
export function diaEMesPorExtenso(isoData: string) {
  const data = dataLocalDeIsoCurto(isoData);
  return `${data.getDate()} de ${MESES_POR_EXTENSO[data.getMonth()]}`;
}

/** Prazo com ano, para textos como "Inscrições até 20 de Agosto de 2026". */
export function diaMesAnoPorExtenso(isoData: string) {
  const data = dataLocalDeIsoCurto(isoData);
  return `${data.getDate()} de ${MESES_POR_EXTENSO[data.getMonth()]} de ${data.getFullYear()}`;
}

/** Data-only ISO → "DD/MM/AAAA", para preencher o campo de Editar Perfil. */
export function dataCurtaBR(isoData: string) {
  const data = dataLocalDeIsoCurto(isoData);
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getFullYear()}`;
}

/**
 * "DD/MM/AAAA" digitado no formulário → data-only ISO. `null` quando o
 * valor ainda está incompleto ou não é uma data válida.
 */
export function isoDeDataCurtaBR(valor: string): string | null {
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length !== 8) return null;

  const dia = Number(digitos.slice(0, 2));
  const mes = Number(digitos.slice(2, 4));
  const ano = Number(digitos.slice(4, 8));
  const data = new Date(ano, mes - 1, dia);
  const valida = data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
  if (!valida) return null;

  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/** Duração em "MM:SS" ou "H:MM:SS", usada em áudio e vídeo. */
export function duracao(segundos: number) {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

/** Data completa do card da Agenda. Ex: "Domingo, 4 de Agosto • 19h". */
export function dataPorExtenso(iso: string) {
  const data = new Date(iso);
  const dia = DIAS_POR_EXTENSO[data.getDay()];
  const mes = MESES_POR_EXTENSO[data.getMonth()];
  return `${dia}, ${data.getDate()} de ${mes} • ${horaCurta(iso)}`;
}

/** Faixa de horário do detalhe do evento. Ex: "19h às 22h". */
export function faixaDeHorario(inicioIso: string, fimIso: string) {
  return `${horaCurta(inicioIso)} às ${horaCurta(fimIso)}`;
}

/** Hora sem minutos quando são zero. Ex: "19h", "19h30". */
export function horaCurta(iso: string) {
  const data = new Date(iso);
  const minutos = data.getMinutes();
  return minutos ? `${data.getHours()}h${String(minutos).padStart(2, '0')}` : `${data.getHours()}h`;
}

/** Intervalo exibido no seletor de período. Ex: "4 – 10 de Agosto". */
export function intervaloPorExtenso(inicio: Date, fim: Date) {
  const mesInicio = MESES_POR_EXTENSO[inicio.getMonth()];
  const mesFim = MESES_POR_EXTENSO[fim.getMonth()];

  if (inicio.getFullYear() !== fim.getFullYear()) {
    return `${inicio.getDate()} de ${mesInicio} ${inicio.getFullYear()} – ${fim.getDate()} de ${mesFim} ${fim.getFullYear()}`;
  }
  if (inicio.getMonth() !== fim.getMonth()) {
    return `${inicio.getDate()} de ${mesInicio} – ${fim.getDate()} de ${mesFim}`;
  }
  return `${inicio.getDate()} – ${fim.getDate()} de ${mesInicio}`;
}

/** Cabeçalho de agrupamento do histórico. Ex: "Agosto 2026". */
export function mesEAno(iso: string) {
  const data = new Date(iso);
  return `${MESES_POR_EXTENSO[data.getMonth()]} ${data.getFullYear()}`;
}

/** Data curta usada nos itens de histórico. Ex: "07 Ago". */
export function diaEMesCurto(iso: string) {
  const data = new Date(iso);
  const mes = MESES_ABREVIADOS[data.getMonth()];
  return `${String(data.getDate()).padStart(2, '0')} ${mes.charAt(0)}${mes.slice(1).toLowerCase()}`;
}

/** Data e hora completas do comprovante. Ex: "07/08/2026 às 14:32". */
export function dataHoraCompleta(iso: string) {
  const data = new Date(iso);
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const hora = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${data.getFullYear()} às ${hora}:${minutos}`;
}

/** Dias restantes até a data informada, nunca negativo. */
export function diasRestantes(iso: string, referencia: Date) {
  const MS_POR_DIA = 24 * 60 * 60 * 1000;
  const diferenca = new Date(iso).getTime() - referencia.getTime();
  return Math.max(0, Math.ceil(diferenca / MS_POR_DIA));
}

/** Contagem regressiva em "MM:SS", usada na expiração do código Pix. */
export function contagemRegressiva(segundos: number) {
  const min = String(Math.floor(segundos / 60)).padStart(2, '0');
  const seg = String(segundos % 60).padStart(2, '0');
  return `${min}:${seg}`;
}

const DIAS_NO_PLURAL = [
  'Domingos',
  'Segundas',
  'Terças',
  'Quartas',
  'Quintas',
  'Sextas',
  'Sábados',
];

/**
 * Recorrência semanal de um grupo. Ex: (4, "20:00") → "Quintas • 20h".
 * Recebe o dia como número (0–6) e a hora em "HH:mm", como vêm do dado.
 */
export function recorrenciaSemanal(diaSemana: number, horario: string) {
  const [hora, minutos] = horario.split(':');
  const horaFormatada = minutos === '00' ? `${Number(hora)}h` : `${Number(hora)}h${minutos}`;
  return `${DIAS_NO_PLURAL[diaSemana]} • ${horaFormatada}`;
}

/** Nome do dia da semana por extenso, para o chip de filtro. Ex: 4 → "Quinta". */
export function nomeDoDiaSemana(diaSemana: number) {
  return DIAS_DA_SEMANA[diaSemana];
}

/** Hora com minutos sempre visíveis, no formato "HH:MM". Ex: "09:15". */
export function horaHHMM(iso: string) {
  const data = new Date(iso);
  return `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`;
}

/** Dia da semana abreviado + hora, para itens mais antigos. Ex: "Ter • 21:10". */
export function diaAbreviadoEHora(iso: string) {
  const data = new Date(iso);
  return `${DIAS_ABREVIADOS[data.getDay()]} • ${horaHHMM(iso)}`;
}

/**
 * Rótulo do agrupamento por período relativo ao momento atual — usado na
 * Central de Notificações (RF-072): "Hoje", "Ontem", "Esta semana" ou
 * "Mais antigas".
 */
export function rotuloPeriodoRelativo(iso: string, agora: Date) {
  const data = new Date(iso);
  const inicioHoje = new Date(agora);
  inicioHoje.setHours(0, 0, 0, 0);
  const inicioOntem = new Date(inicioHoje);
  inicioOntem.setDate(inicioOntem.getDate() - 1);
  const inicioSemana = new Date(inicioHoje);
  inicioSemana.setDate(inicioSemana.getDate() - 7);

  if (data >= inicioHoje) return 'Hoje';
  if (data >= inicioOntem) return 'Ontem';
  if (data >= inicioSemana) return 'Esta semana';
  return 'Mais antigas';
}

/** Dia da semana + hora, como aparece nos cards de evento. Ex: "Sábado • 19h". */
export function diaSemanaEHora(iso: string) {
  const data = new Date(iso);
  const hora = data.getHours();
  const minutos = data.getMinutes();
  const horaFormatada = minutos ? `${hora}h${String(minutos).padStart(2, '0')}` : `${hora}h`;
  return `${DIAS_DA_SEMANA[data.getDay()]} • ${horaFormatada}`;
}

/** Dia da semana por extenso + hora, para o card de próxima escala. Ex: "Domingo, 16 de Agosto • 19h". */
export function diaSemanaEDataEHora(iso: string) {
  const data = new Date(iso);
  const dia = DIAS_POR_EXTENSO[data.getDay()];
  const mes = MESES_POR_EXTENSO[data.getMonth()];
  return `${dia}, ${data.getDate()} de ${mes} • ${horaCurta(iso)}`;
}

const ROTULOS_DIA_ATUACAO: Record<string, string> = {
  domingo: 'Domingos',
  segunda: 'Segundas',
  terca: 'Terças',
  quarta: 'Quartas',
  quinta: 'Quintas',
  sexta: 'Sextas',
  sabado: 'Sábados',
  eventos: 'Eventos',
};

/**
 * Dias/ocasiões em que um ministério normalmente atua (RF-103).
 * Recebe tokens livres (dia da semana ou "eventos") e devolve o texto
 * já formatado. Ex: (["domingo", "quinta"]) → "Domingos e Quintas".
 */
export function diasAtuacaoPorExtenso(dias: string[]) {
  const rotulos = dias.map((dia) => ROTULOS_DIA_ATUACAO[dia] ?? dia);
  if (rotulos.length <= 1) return rotulos.join('');
  return `${rotulos.slice(0, -1).join(', ')} e ${rotulos[rotulos.length - 1]}`;
}
