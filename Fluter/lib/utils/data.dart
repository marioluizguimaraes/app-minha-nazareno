/// Formatação de datas. Espelha app/src/utils/data.ts.
///
/// Os mocks guardam datas em ISO 8601 puro (ex: "2026-08-18T19:00:00"), como
/// uma API real devolveria. Toda apresentação ("Sábado • 19h", "18 MAI") é
/// responsabilidade da tela e mora aqui.
library;

const _diasDaSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const _diasAbreviados = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const _mesesAbreviados = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];
const _diasPorExtenso = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado',
];
const _mesesPorExtenso = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro',
  'Outubro', 'Novembro', 'Dezembro',
];
const _diasNoPlural = ['Domingos', 'Segundas', 'Terças', 'Quartas', 'Quintas', 'Sextas', 'Sábados'];
const _rotulosDiaAtuacao = {
  'domingo': 'Domingos',
  'segunda': 'Segundas',
  'terca': 'Terças',
  'quarta': 'Quartas',
  'quinta': 'Quintas',
  'sexta': 'Sextas',
  'sabado': 'Sábados',
  'eventos': 'Eventos',
};

/// Flutter's DateTime.weekday: 1=Monday..7=Sunday. Convertemos para o índice
/// 0=Domingo..6=Sábado usado pelos arrays acima (como em JS Date.getDay()).
int _getDay(DateTime d) => d.weekday % 7;

String _pad2(int n) => n.toString().padLeft(2, '0');

/// Número do dia, para o badge de data de evento. Ex: "18".
String diaDoMes(String iso) => _pad2(DateTime.parse(iso).day);

/// Mês abreviado em maiúsculas, para o badge de data. Ex: "MAI".
String mesAbreviado(String iso) => _mesesAbreviados[DateTime.parse(iso).month - 1];

String _capitalizado(String mesMaiusculo) =>
    '${mesMaiusculo[0]}${mesMaiusculo.substring(1).toLowerCase()}';

/// Data curta com mês abreviado. Ex: "03 Ago 2026".
String dataPorExtensoCurta(String iso) {
  final data = DateTime.parse(iso);
  final mes = _capitalizado(_mesesAbreviados[data.month - 1]);
  return '${_pad2(data.day)} $mes ${data.year}';
}

/// Data por extenso do cabeçalho de pregação. Ex: "03 de Agosto de 2026".
String dataLongaPorExtenso(String iso) {
  final data = DateTime.parse(iso);
  return '${_pad2(data.day)} de ${_mesesPorExtenso[data.month - 1]} de ${data.year}';
}

/// Parseia uma data-only ISO ("2026-08-20") como meia-noite local.
DateTime _dataLocalDeIsoCurto(String isoData) {
  final partes = isoData.split('-').map(int.parse).toList();
  return DateTime(partes[0], partes[1], partes[2]);
}

/// Prazo sem ano, para textos como "Até 20 de Agosto".
String diaEMesPorExtenso(String isoData) {
  final data = _dataLocalDeIsoCurto(isoData);
  return '${data.day} de ${_mesesPorExtenso[data.month - 1]}';
}

/// Prazo com ano, para textos como "Inscrições até 20 de Agosto de 2026".
String diaMesAnoPorExtenso(String isoData) {
  final data = _dataLocalDeIsoCurto(isoData);
  return '${data.day} de ${_mesesPorExtenso[data.month - 1]} de ${data.year}';
}

/// Data-only ISO → "DD/MM/AAAA", para preencher o campo de Editar Perfil.
String dataCurtaBR(String isoData) {
  final data = _dataLocalDeIsoCurto(isoData);
  return '${_pad2(data.day)}/${_pad2(data.month)}/${data.year}';
}

/// "DD/MM/AAAA" digitado no formulário → data-only ISO, ou `null` se inválida.
String? isoDeDataCurtaBR(String valor) {
  final digitos = valor.replaceAll(RegExp(r'\D'), '');
  if (digitos.length != 8) return null;

  final dia = int.parse(digitos.substring(0, 2));
  final mes = int.parse(digitos.substring(2, 4));
  final ano = int.parse(digitos.substring(4, 8));
  try {
    final data = DateTime(ano, mes, dia);
    final valida = data.year == ano && data.month == mes && data.day == dia;
    if (!valida) return null;
    return '$ano-${_pad2(mes)}-${_pad2(dia)}';
  } catch (_) {
    return null;
  }
}

/// Duração em "MM:SS" ou "H:MM:SS", usada em áudio e vídeo.
String duracao(int segundos) {
  final h = segundos ~/ 3600;
  final m = (segundos % 3600) ~/ 60;
  final s = segundos % 60;
  return h > 0 ? '$h:${_pad2(m)}:${_pad2(s)}' : '$m:${_pad2(s)}';
}

/// Data completa do card da Agenda. Ex: "Domingo, 4 de Agosto • 19h".
String dataPorExtenso(String iso) {
  final data = DateTime.parse(iso);
  final dia = _diasPorExtenso[_getDay(data)];
  final mes = _mesesPorExtenso[data.month - 1];
  return '$dia, ${data.day} de $mes • ${horaCurta(iso)}';
}

/// Faixa de horário do detalhe do evento. Ex: "19h às 22h".
String faixaDeHorario(String inicioIso, String fimIso) =>
    '${horaCurta(inicioIso)} às ${horaCurta(fimIso)}';

/// Hora sem minutos quando são zero. Ex: "19h", "19h30".
String horaCurta(String iso) {
  final data = DateTime.parse(iso);
  return data.minute != 0 ? '${data.hour}h${_pad2(data.minute)}' : '${data.hour}h';
}

/// Intervalo exibido no seletor de período. Ex: "4 – 10 de Agosto".
String intervaloPorExtenso(DateTime inicio, DateTime fim) {
  final mesInicio = _mesesPorExtenso[inicio.month - 1];
  final mesFim = _mesesPorExtenso[fim.month - 1];

  if (inicio.year != fim.year) {
    return '${inicio.day} de $mesInicio ${inicio.year} – ${fim.day} de $mesFim ${fim.year}';
  }
  if (inicio.month != fim.month) {
    return '${inicio.day} de $mesInicio – ${fim.day} de $mesFim';
  }
  return '${inicio.day} – ${fim.day} de $mesInicio';
}

/// Cabeçalho de agrupamento do histórico. Ex: "Agosto 2026".
String mesEAno(String iso) {
  final data = DateTime.parse(iso);
  return '${_mesesPorExtenso[data.month - 1]} ${data.year}';
}

/// Data curta usada nos itens de histórico. Ex: "07 Ago".
String diaEMesCurto(String iso) {
  final data = DateTime.parse(iso);
  final mes = _capitalizado(_mesesAbreviados[data.month - 1]);
  return '${_pad2(data.day)} $mes';
}

/// Data e hora completas do comprovante. Ex: "07/08/2026 às 14:32".
String dataHoraCompleta(String iso) {
  final data = DateTime.parse(iso);
  return '${_pad2(data.day)}/${_pad2(data.month)}/${data.year} às '
      '${_pad2(data.hour)}:${_pad2(data.minute)}';
}

/// Dias restantes até a data informada, nunca negativo.
int diasRestantes(String iso, DateTime referencia) {
  const msPorDia = 24 * 60 * 60 * 1000;
  final diferenca = DateTime.parse(iso).difference(referencia).inMilliseconds;
  return (diferenca / msPorDia).ceil().clamp(0, 1 << 31);
}

/// Contagem regressiva em "MM:SS", usada na expiração do código Pix.
String contagemRegressiva(int segundos) {
  final min = (segundos ~/ 60).toString().padLeft(2, '0');
  final seg = (segundos % 60).toString().padLeft(2, '0');
  return '$min:$seg';
}

/// Recorrência semanal de um grupo. Ex: (4, "20:00") → "Quintas • 20h".
String recorrenciaSemanal(int diaSemana, String horario) {
  final partes = horario.split(':');
  final hora = int.parse(partes[0]);
  final minutos = partes[1];
  final horaFormatada = minutos == '00' ? '${hora}h' : '${hora}h$minutos';
  return '${_diasNoPlural[diaSemana]} • $horaFormatada';
}

/// Nome do dia da semana por extenso, para o chip de filtro. Ex: 4 → "Quinta".
String nomeDoDiaSemana(int diaSemana) => _diasDaSemana[diaSemana];

/// Hora com minutos sempre visíveis, no formato "HH:MM". Ex: "09:15".
String horaHHMM(String iso) {
  final data = DateTime.parse(iso);
  return '${_pad2(data.hour)}:${_pad2(data.minute)}';
}

/// Dia da semana abreviado + hora, para itens mais antigos. Ex: "Ter • 21:10".
String diaAbreviadoEHora(String iso) {
  final data = DateTime.parse(iso);
  return '${_diasAbreviados[_getDay(data)]} • ${horaHHMM(iso)}';
}

/// Rótulo do agrupamento por período relativo ao momento atual — usado na
/// Central de Notificações: "Hoje", "Ontem", "Esta semana" ou "Mais antigas".
String rotuloPeriodoRelativo(String iso, DateTime agora) {
  final data = DateTime.parse(iso);
  final inicioHoje = DateTime(agora.year, agora.month, agora.day);
  final inicioOntem = inicioHoje.subtract(const Duration(days: 1));
  final inicioSemana = inicioHoje.subtract(const Duration(days: 7));

  if (!data.isBefore(inicioHoje)) return 'Hoje';
  if (!data.isBefore(inicioOntem)) return 'Ontem';
  if (!data.isBefore(inicioSemana)) return 'Esta semana';
  return 'Mais antigas';
}

/// Dia da semana + hora, como aparece nos cards de evento. Ex: "Sábado • 19h".
String diaSemanaEHora(String iso) {
  final data = DateTime.parse(iso);
  final horaFormatada = data.minute != 0 ? '${data.hour}h${_pad2(data.minute)}' : '${data.hour}h';
  return '${_diasDaSemana[_getDay(data)]} • $horaFormatada';
}

/// Dia da semana por extenso + hora, para o card de próxima escala.
/// Ex: "Domingo, 16 de Agosto • 19h".
String diaSemanaEDataEHora(String iso) {
  final data = DateTime.parse(iso);
  final dia = _diasPorExtenso[_getDay(data)];
  final mes = _mesesPorExtenso[data.month - 1];
  return '$dia, ${data.day} de $mes • ${horaCurta(iso)}';
}

/// Dias/ocasiões em que um ministério normalmente atua.
/// Ex: (["domingo", "quinta"]) → "Domingos e Quintas".
String diasAtuacaoPorExtenso(List<String> dias) {
  final rotulos = dias.map((dia) => _rotulosDiaAtuacao[dia] ?? dia).toList();
  if (rotulos.length <= 1) return rotulos.join();
  return '${rotulos.sublist(0, rotulos.length - 1).join(', ')} e ${rotulos.last}';
}
