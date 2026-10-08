import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Categorias de evento usadas no filtro da Agenda (RF-020).
/// Espelha app/src/services/eventosService.ts.
enum CategoriaEvento { culto, jovens, especial, grupos }

CategoriaEvento _categoriaEventoFromJson(String value) =>
    CategoriaEvento.values.firstWhere((v) => v.name == value);

/// Períodos do seletor da Agenda (RF-020a).
enum PeriodoAgenda { semana, mes, bimestre, semestre, ano }

class Evento {
  const Evento({
    required this.id,
    required this.titulo,
    required this.categoria,
    required this.dataHora,
    required this.dataHoraFim,
    required this.local,
    required this.endereco,
    required this.imagemUrl,
    required this.mapaUrl,
    required this.descricao,
    required this.confirmados,
    required this.vagasLimite,
  });

  factory Evento.fromJson(Map<String, dynamic> json) => Evento(
        id: json['id'] as String,
        titulo: json['titulo'] as String,
        categoria: _categoriaEventoFromJson(json['categoria'] as String),
        dataHora: json['dataHora'] as String,
        dataHoraFim: json['dataHoraFim'] as String,
        local: json['local'] as String,
        endereco: json['endereco'] as String,
        imagemUrl: json['imagemUrl'] as String?,
        mapaUrl: json['mapaUrl'] as String?,
        descricao: json['descricao'] as String,
        confirmados: json['confirmados'] as int,
        vagasLimite: json['vagasLimite'] as int?,
      );

  final String id;
  final String titulo;
  final CategoriaEvento categoria;

  /// ISO 8601 — a formatação para exibição é responsabilidade da tela.
  final String dataHora;
  final String dataHoraFim;
  final String local;
  final String endereco;
  final String? imagemUrl;

  /// Imagem estática do mini-mapa; sem ela, a tela mostra o espaço reservado.
  final String? mapaUrl;
  final String descricao;
  final int confirmados;

  /// `null` = sem limite de vagas (RF-022).
  final int? vagasLimite;
}

class _Presenca {
  const _Presenca({required this.id, required this.usuarioId, required this.eventoId});

  factory _Presenca.fromJson(Map<String, dynamic> json) => _Presenca(
        id: json['id'] as String,
        usuarioId: json['usuarioId'] as String,
        eventoId: json['eventoId'] as String,
      );

  final String id;
  final String usuarioId;
  final String eventoId;
}

/// Evento com o RSVP do usuário resolvido — é o que as telas consomem.
class EventoComPresenca extends Evento {
  const EventoComPresenca({
    required super.id,
    required super.titulo,
    required super.categoria,
    required super.dataHora,
    required super.dataHoraFim,
    required super.local,
    required super.endereco,
    required super.imagemUrl,
    required super.mapaUrl,
    required super.descricao,
    required super.confirmados,
    required super.vagasLimite,
    required this.confirmado,
  });

  final bool confirmado;
}

const _latenciaSimulada = Duration(milliseconds: 400);

class EventosService {
  List<Evento>? _eventosCache;
  List<_Presenca>? _presencas;

  Future<List<Evento>> getEventos() async {
    if (_eventosCache != null) return _eventosCache!;
    final raw = await rootBundle.loadString('assets/mocks/eventos.json');
    final lista = json.decode(raw) as List<dynamic>;
    _eventosCache = lista.map((e) => Evento.fromJson(e as Map<String, dynamic>)).toList();
    return _eventosCache!;
  }

  Future<List<_Presenca>> _getPresencas() async {
    if (_presencas != null) return _presencas!;
    final raw = await rootBundle.loadString('assets/mocks/presencas.json');
    final lista = json.decode(raw) as List<dynamic>;
    _presencas = lista.map((e) => _Presenca.fromJson(e as Map<String, dynamic>)).toList();
    return _presencas!;
  }

  Future<EventoComPresenca> _comPresenca(Evento evento, {String usuarioId = 'usr_001'}) async {
    final presencas = await _getPresencas();
    final confirmado =
        presencas.any((p) => p.eventoId == evento.id && p.usuarioId == usuarioId);
    return EventoComPresenca(
      id: evento.id,
      titulo: evento.titulo,
      categoria: evento.categoria,
      dataHora: evento.dataHora,
      dataHoraFim: evento.dataHoraFim,
      local: evento.local,
      endereco: evento.endereco,
      imagemUrl: evento.imagemUrl,
      mapaUrl: evento.mapaUrl,
      descricao: evento.descricao,
      confirmados: evento.confirmados,
      vagasLimite: evento.vagasLimite,
      confirmado: confirmado,
    );
  }

  Future<EventoComPresenca?> getEventoPorId(String id) async {
    final eventos = await getEventos();
    for (final evento in eventos) {
      if (evento.id == id) return _comPresenca(evento);
    }
    return null;
  }

  /// Início e fim do intervalo exibido na Agenda, conforme o período (RF-020a).
  (DateTime, DateTime) intervaloDoPeriodo(PeriodoAgenda periodo, DateTime referencia) {
    var inicio = DateTime(referencia.year, referencia.month, referencia.day);
    DateTime fim;

    switch (periodo) {
      case PeriodoAgenda.semana:
        // Semana de domingo a sábado, como na faixa de dias do protótipo.
        inicio = inicio.subtract(Duration(days: inicio.weekday % 7));
        fim = inicio.add(const Duration(days: 6));
      case PeriodoAgenda.mes:
        inicio = DateTime(inicio.year, inicio.month, 1);
        fim = DateTime(inicio.year, inicio.month + 1, 0);
      case PeriodoAgenda.bimestre:
        inicio = DateTime(inicio.year, inicio.month, 1);
        fim = DateTime(inicio.year, inicio.month + 2, 0);
      case PeriodoAgenda.semestre:
        inicio = DateTime(inicio.year, inicio.month, 1);
        fim = DateTime(inicio.year, inicio.month + 6, 0);
      case PeriodoAgenda.ano:
        inicio = DateTime(inicio.year, 1, 1);
        fim = DateTime(inicio.year + 1, 1, 0);
    }

    fim = DateTime(fim.year, fim.month, fim.day, 23, 59, 59, 999);
    return (inicio, fim);
  }

  /// Avança ou retrocede o período pelas setas do seletor (RF-020a).
  DateTime deslocarPeriodo(PeriodoAgenda periodo, DateTime referencia, int passos) {
    switch (periodo) {
      case PeriodoAgenda.semana:
        return referencia.add(Duration(days: 7 * passos));
      case PeriodoAgenda.mes:
        return DateTime(referencia.year, referencia.month + passos, referencia.day);
      case PeriodoAgenda.bimestre:
        return DateTime(referencia.year, referencia.month + 2 * passos, referencia.day);
      case PeriodoAgenda.semestre:
        return DateTime(referencia.year, referencia.month + 6 * passos, referencia.day);
      case PeriodoAgenda.ano:
        return DateTime(referencia.year + passos, referencia.month, referencia.day);
    }
  }

  /// Eventos do intervalo, opcionalmente filtrados por categoria (RF-020).
  Future<List<EventoComPresenca>> getEventosDoPeriodo({
    required PeriodoAgenda periodo,
    required DateTime referencia,
    CategoriaEvento? categoria,
  }) async {
    final (inicio, fim) = intervaloDoPeriodo(periodo, referencia);
    final eventos = await getEventos();

    final filtrados = eventos.where((evento) {
      final data = DateTime.parse(evento.dataHora);
      final noIntervalo = !data.isBefore(inicio) && !data.isAfter(fim);
      final naCategoria = categoria == null || evento.categoria == categoria;
      return noIntervalo && naCategoria;
    }).toList()
      ..sort((a, b) => a.dataHora.compareTo(b.dataHora));

    return Future.wait(filtrados.map(_comPresenca));
  }

  /// Próximos eventos ordenados por data — usado no carrossel da Home (RF-005).
  Future<List<Evento>> getProximosEventos([int? limite]) async {
    final eventos = List<Evento>.from(await getEventos())
      ..sort((a, b) => a.dataHora.compareTo(b.dataHora));
    return limite != null ? eventos.take(limite).toList() : eventos;
  }

  /// Dias do intervalo que possuem evento — alimenta os dots da faixa (RF-020c).
  Future<Set<DateTime>> getDiasComEvento(DateTime inicio, DateTime fim) async {
    final eventos = await getEventos();
    final dias = <DateTime>{};
    for (final evento in eventos) {
      final data = DateTime.parse(evento.dataHora);
      if (!data.isBefore(inicio) && !data.isAfter(fim)) {
        dias.add(DateTime(data.year, data.month, data.day));
      }
    }
    return dias;
  }

  /// Confirmação de presença / RSVP (RF-021).
  Future<EventoComPresenca> confirmarPresenca(String eventoId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final eventos = await getEventos();
    final evento = eventos.firstWhere(
      (e) => e.id == eventoId,
      orElse: () => throw Exception('Evento não encontrado.'),
    );

    final presencas = await _getPresencas();
    final jaConfirmado = presencas.any((p) => p.eventoId == eventoId && p.usuarioId == usuarioId);

    // RF-022: respeitar o limite de vagas, quando houver.
    if (!jaConfirmado && evento.vagasLimite != null && evento.confirmados >= evento.vagasLimite!) {
      throw Exception('As vagas para este evento se esgotaram.');
    }

    if (!jaConfirmado) {
      presencas.add(_Presenca(id: 'prs_${eventoId}_$usuarioId', usuarioId: usuarioId, eventoId: eventoId));
    }

    return _comPresenca(evento, usuarioId: usuarioId);
  }

  /// Cancelamento da confirmação (RF-024).
  Future<EventoComPresenca> cancelarPresenca(String eventoId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final presencas = await _getPresencas();
    presencas.removeWhere((p) => p.eventoId == eventoId && p.usuarioId == usuarioId);

    final eventos = await getEventos();
    final evento = eventos.firstWhere(
      (e) => e.id == eventoId,
      orElse: () => throw Exception('Evento não encontrado.'),
    );
    return _comPresenca(evento, usuarioId: usuarioId);
  }

  /// Eventos com presença confirmada, separados por já terem acontecido ou
  /// não — alimenta o segmented control de "Meus Eventos" (RF-024).
  Future<({List<EventoComPresenca> proximos, List<EventoComPresenca> realizados})> getMeusEventos(
    String usuarioId,
    DateTime agora,
  ) async {
    final eventos = await getEventos();
    final presencas = await _getPresencas();

    final meusEventos = eventos
        .where((evento) => presencas.any((p) => p.eventoId == evento.id && p.usuarioId == usuarioId))
        .toList();
    final meus = await Future.wait(meusEventos.map((e) => _comPresenca(e, usuarioId: usuarioId)));

    final proximos = meus.where((e) => !DateTime.parse(e.dataHoraFim).isBefore(agora)).toList()
      ..sort((a, b) => a.dataHora.compareTo(b.dataHora));

    final realizados = meus.where((e) => DateTime.parse(e.dataHoraFim).isBefore(agora)).toList()
      ..sort((a, b) => b.dataHora.compareTo(a.dataHora));

    return (proximos: proximos, realizados: realizados);
  }
}

final eventosServiceProvider = Provider<EventosService>((ref) => EventosService());
