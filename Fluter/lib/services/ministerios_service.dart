import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'grupos_service.dart' show Pessoa;

/// Categorias de ministério usadas no filtro da listagem (RF-102).
/// Espelha app/src/services/ministeriosService.ts.
enum CategoriaMinisterio { louvor, midia, recepcao, infantil, intercessao }

CategoriaMinisterio _categoriaMinisterioFromJson(String value) =>
    CategoriaMinisterio.values.firstWhere((v) => v.name == value);

class _MinisterioBruto {
  const _MinisterioBruto({
    required this.id,
    required this.nome,
    required this.categoria,
    required this.categoriaLabel,
    required this.descricao,
    required this.imagemUrl,
    required this.liderId,
    required this.liderDesde,
    required this.diasAtuacao,
    required this.oQueVaiFazer,
    required this.aceitaNovosVoluntarios,
    required this.voluntarioIds,
  });

  factory _MinisterioBruto.fromJson(Map<String, dynamic> json) => _MinisterioBruto(
        id: json['id'] as String,
        nome: json['nome'] as String,
        categoria: _categoriaMinisterioFromJson(json['categoria'] as String),
        categoriaLabel: json['categoriaLabel'] as String,
        descricao: json['descricao'] as String,
        imagemUrl: json['imagemUrl'] as String?,
        liderId: json['liderId'] as String,
        liderDesde: json['liderDesde'] as int,
        diasAtuacao: (json['diasAtuacao'] as List).cast<String>(),
        oQueVaiFazer: (json['oQueVaiFazer'] as List).cast<String>(),
        aceitaNovosVoluntarios: json['aceitaNovosVoluntarios'] as bool,
        voluntarioIds: (json['voluntarioIds'] as List).cast<String>(),
      );

  final String id;
  final String nome;
  final CategoriaMinisterio categoria;
  final String categoriaLabel;
  final String descricao;
  final String? imagemUrl;
  final String liderId;
  final int liderDesde;
  final List<String> diasAtuacao;
  final List<String> oQueVaiFazer;
  final bool aceitaNovosVoluntarios;
  final List<String> voluntarioIds;

  _MinisterioBruto comVoluntarios(List<String> novosVoluntarioIds) => _MinisterioBruto(
        id: id,
        nome: nome,
        categoria: categoria,
        categoriaLabel: categoriaLabel,
        descricao: descricao,
        imagemUrl: imagemUrl,
        liderId: liderId,
        liderDesde: liderDesde,
        diasAtuacao: diasAtuacao,
        oQueVaiFazer: oQueVaiFazer,
        aceitaNovosVoluntarios: aceitaNovosVoluntarios,
        voluntarioIds: novosVoluntarioIds,
      );
}

/// Ministério já com as relações resolvidas — é o que as telas consomem.
class Ministerio {
  const Ministerio({
    required this.id,
    required this.nome,
    required this.categoria,
    required this.categoriaLabel,
    required this.descricao,
    required this.imagemUrl,
    required this.liderDesde,
    required this.diasAtuacao,
    required this.oQueVaiFazer,
    required this.aceitaNovosVoluntarios,
    required this.lider,
    required this.voluntarios,
    required this.souVoluntario,
  });

  final String id;
  final String nome;
  final CategoriaMinisterio categoria;
  final String categoriaLabel;
  final String descricao;
  final String? imagemUrl;
  final int liderDesde;
  final List<String> diasAtuacao;
  final List<String> oQueVaiFazer;
  final bool aceitaNovosVoluntarios;
  final Pessoa lider;
  final List<Pessoa> voluntarios;

  /// Se a pessoa logada já é voluntária (RF-101, RF-104/RF-105).
  final bool souVoluntario;
}

enum StatusEscala { confirmado, aguardandoConfirmacao, indisponivel }

StatusEscala _statusEscalaFromJson(String value) => switch (value) {
      'confirmado' => StatusEscala.confirmado,
      'aguardando_confirmacao' => StatusEscala.aguardandoConfirmacao,
      'indisponivel' => StatusEscala.indisponivel,
      _ => throw ArgumentError('Status de escala desconhecido: $value'),
    };

class _EscalaBruta {
  const _EscalaBruta({
    required this.id,
    required this.ministerioId,
    required this.usuarioId,
    required this.dataHora,
    required this.funcao,
    required this.status,
  });

  factory _EscalaBruta.fromJson(Map<String, dynamic> json) => _EscalaBruta(
        id: json['id'] as String,
        ministerioId: json['ministerioId'] as String,
        usuarioId: json['usuarioId'] as String,
        dataHora: json['dataHora'] as String,
        funcao: json['funcao'] as String,
        status: _statusEscalaFromJson(json['status'] as String),
      );

  final String id;
  final String ministerioId;
  final String usuarioId;
  final String dataHora;
  final String funcao;
  final StatusEscala status;

  _EscalaBruta comStatus(StatusEscala novoStatus) => _EscalaBruta(
        id: id,
        ministerioId: ministerioId,
        usuarioId: usuarioId,
        dataHora: dataHora,
        funcao: funcao,
        status: novoStatus,
      );
}

/// Ministério resumido, referenciado por uma escala.
class MinisterioResumo {
  const MinisterioResumo({
    required this.id,
    required this.nome,
    required this.categoria,
    required this.categoriaLabel,
  });

  final String id;
  final String nome;
  final CategoriaMinisterio categoria;
  final String categoriaLabel;
}

/// Escala já com o ministério resolvido — é o que a tela de Minha Escalação consome.
class Escala {
  const Escala({
    required this.id,
    required this.dataHora,
    required this.funcao,
    required this.status,
    required this.ministerio,
  });

  final String id;
  final String dataHora;
  final String funcao;
  final StatusEscala status;
  final MinisterioResumo ministerio;
}

const _latenciaSimulada = Duration(milliseconds: 400);

class MinisteriosService {
  List<_MinisterioBruto>? _ministerios;
  List<_EscalaBruta>? _escalas;
  List<Pessoa>? _usuarios;

  /// Solicitações de "Quero Servir" aguardando aprovação do líder (RF-104).
  final List<({String ministerioId, String usuarioId})> _solicitacoesPendentes = [];

  Future<List<_MinisterioBruto>> _carregarMinisterios() async {
    if (_ministerios != null) return _ministerios!;
    final raw = await rootBundle.loadString('assets/mocks/ministerios.json');
    final lista = json.decode(raw) as List<dynamic>;
    _ministerios = lista.map((e) => _MinisterioBruto.fromJson(e as Map<String, dynamic>)).toList();
    return _ministerios!;
  }

  Future<List<_EscalaBruta>> _carregarEscalas() async {
    if (_escalas != null) return _escalas!;
    final raw = await rootBundle.loadString('assets/mocks/escalas.json');
    final lista = json.decode(raw) as List<dynamic>;
    _escalas = lista.map((e) => _EscalaBruta.fromJson(e as Map<String, dynamic>)).toList();
    return _escalas!;
  }

  Future<List<Pessoa>> _carregarUsuarios() async {
    if (_usuarios != null) return _usuarios!;
    final raw = await rootBundle.loadString('assets/mocks/usuarios.json');
    final lista = json.decode(raw) as List<dynamic>;
    _usuarios = lista.map((e) => Pessoa.fromJson(e as Map<String, dynamic>)).toList();
    return _usuarios!;
  }

  Future<Pessoa?> _resolverPessoa(String id) async {
    final usuarios = await _carregarUsuarios();
    for (final usuario in usuarios) {
      if (usuario.id == id) return usuario;
    }
    return null;
  }

  Future<Ministerio> _comRelacoes(_MinisterioBruto ministerio, String usuarioId) async {
    final lider = await _resolverPessoa(ministerio.liderId);
    if (lider == null) {
      throw Exception('Líder não encontrado para o ministério ${ministerio.id}.');
    }
    final voluntarios =
        (await Future.wait(ministerio.voluntarioIds.map(_resolverPessoa))).whereType<Pessoa>().toList();

    return Ministerio(
      id: ministerio.id,
      nome: ministerio.nome,
      categoria: ministerio.categoria,
      categoriaLabel: ministerio.categoriaLabel,
      descricao: ministerio.descricao,
      imagemUrl: ministerio.imagemUrl,
      liderDesde: ministerio.liderDesde,
      diasAtuacao: ministerio.diasAtuacao,
      oQueVaiFazer: ministerio.oQueVaiFazer,
      aceitaNovosVoluntarios: ministerio.aceitaNovosVoluntarios,
      lider: lider,
      voluntarios: voluntarios,
      souVoluntario: ministerio.voluntarioIds.contains(usuarioId),
    );
  }

  /// Todos os ministérios da igreja, com a participação do usuário resolvida (RF-100, RF-101).
  Future<List<Ministerio>> getMinisterios({String usuarioId = 'usr_001'}) async {
    final ministerios = await _carregarMinisterios();
    return Future.wait(ministerios.map((m) => _comRelacoes(m, usuarioId)));
  }

  Future<Ministerio?> getMinisterioPorId(String id, {String usuarioId = 'usr_001'}) async {
    final ministerios = await _carregarMinisterios();
    for (final ministerio in ministerios) {
      if (ministerio.id == id) return _comRelacoes(ministerio, usuarioId);
    }
    return null;
  }

  /// Ministérios em que o usuário já é voluntário — alimenta o card de
  /// resumo da listagem.
  Future<List<Ministerio>> getMeusMinisterios({String usuarioId = 'usr_001'}) async {
    final todos = await getMinisterios(usuarioId: usuarioId);
    return todos.where((m) => m.souVoluntario).toList();
  }

  /// Se já existe uma solicitação de "Quero Servir" aguardando aprovação
  /// para este ministério.
  bool temSolicitacaoPendente(String ministerioId, {String usuarioId = 'usr_001'}) {
    return _solicitacoesPendentes.any((s) => s.ministerioId == ministerioId && s.usuarioId == usuarioId);
  }

  /// Envio da solicitação "Quero Servir", para aprovação do líder (RF-104).
  Future<void> solicitarInscricao(String ministerioId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final ministerios = await _carregarMinisterios();
    final ministerio = ministerios.firstWhere(
      (m) => m.id == ministerioId,
      orElse: () => throw Exception('Ministério não encontrado.'),
    );
    if (!ministerio.aceitaNovosVoluntarios) {
      throw Exception('Este ministério não está recebendo novos voluntários no momento.');
    }
    if (!temSolicitacaoPendente(ministerioId, usuarioId: usuarioId)) {
      _solicitacoesPendentes.add((ministerioId: ministerioId, usuarioId: usuarioId));
    }
  }

  /// Saída do ministério — remove a pessoa da lista de voluntários.
  Future<void> sairDoMinisterio(String ministerioId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final ministerios = await _carregarMinisterios();
    _ministerios = [
      for (final ministerio in ministerios)
        ministerio.id == ministerioId
            ? ministerio.comVoluntarios(ministerio.voluntarioIds.where((id) => id != usuarioId).toList())
            : ministerio,
    ];
  }

  Future<Escala> _comMinisterioResolvido(_EscalaBruta escala) async {
    final ministerios = await _carregarMinisterios();
    final ministerio = ministerios.firstWhere(
      (m) => m.id == escala.ministerioId,
      orElse: () => throw Exception('Ministério não encontrado para a escala ${escala.id}.'),
    );
    return Escala(
      id: escala.id,
      dataHora: escala.dataHora,
      funcao: escala.funcao,
      status: escala.status,
      ministerio: MinisterioResumo(
        id: ministerio.id,
        nome: ministerio.nome,
        categoria: ministerio.categoria,
        categoriaLabel: ministerio.categoriaLabel,
      ),
    );
  }

  /// Escalas da pessoa, de todos os ministérios em que ela serve (RF-106).
  /// Ordenadas por data — quem consome decide como agrupar/filtrar.
  Future<List<Escala>> getMinhaEscalacao({String usuarioId = 'usr_001'}) async {
    final escalas = await _carregarEscalas();
    final minhas = escalas.where((e) => e.usuarioId == usuarioId).toList()
      ..sort((a, b) => a.dataHora.compareTo(b.dataHora));
    return Future.wait(minhas.map(_comMinisterioResolvido));
  }

  /// Próximas escalas de um ministério específico — usado no Detalhe do
  /// Ministério (RF-105).
  Future<Escala?> getProximaEscalaDoMinisterio(
    String ministerioId, {
    String usuarioId = 'usr_001',
    DateTime? referencia,
  }) async {
    final ref = referencia ?? DateTime.now();
    final minhas = await getMinhaEscalacao(usuarioId: usuarioId);
    final filtradas = minhas
        .where((e) => e.ministerio.id == ministerioId && !DateTime.parse(e.dataHora).isBefore(ref))
        .toList()
      ..sort((a, b) => a.dataHora.compareTo(b.dataHora));
    return filtradas.isEmpty ? null : filtradas.first;
  }

  /// Confirmação de disponibilidade para uma escala futura (RF-107).
  Future<Escala> confirmarEscala(String escalaId) async {
    await Future.delayed(_latenciaSimulada);
    final escalas = await _carregarEscalas();
    _escalas = [
      for (final e in escalas) e.id == escalaId ? e.comStatus(StatusEscala.confirmado) : e,
    ];
    final atualizada = _escalas!.firstWhere(
      (e) => e.id == escalaId,
      orElse: () => throw Exception('Escala não encontrada.'),
    );
    return _comMinisterioResolvido(atualizada);
  }

  /// Aviso de indisponibilidade para uma escala futura, notificando o líder (RF-107).
  Future<Escala> avisarIndisponibilidade(String escalaId) async {
    await Future.delayed(_latenciaSimulada);
    final escalas = await _carregarEscalas();
    _escalas = [
      for (final e in escalas) e.id == escalaId ? e.comStatus(StatusEscala.indisponivel) : e,
    ];
    final atualizada = _escalas!.firstWhere(
      (e) => e.id == escalaId,
      orElse: () => throw Exception('Escala não encontrada.'),
    );
    return _comMinisterioResolvido(atualizada);
  }
}

final ministeriosServiceProvider = Provider<MinisteriosService>((ref) => MinisteriosService());
