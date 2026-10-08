import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Faixa etária/público do grupo — alimenta o selo da listagem (RF-030).
/// Espelha app/src/services/gruposService.ts.
enum FaixaEtaria { geral, casais, jovens, mulheres }

FaixaEtaria _faixaEtariaFromJson(String value) =>
    FaixaEtaria.values.firstWhere((v) => v.name == value);

/// Pessoa referenciada por outras entidades (líder, membro).
class Pessoa {
  const Pessoa({required this.id, required this.nome, required this.fotoUrl, required this.papel});

  factory Pessoa.fromJson(Map<String, dynamic> json) => Pessoa(
        id: json['id'] as String,
        nome: json['nome'] as String,
        fotoUrl: json['fotoUrl'] as String?,
        papel: json['papel'] as String,
      );

  final String id;
  final String nome;
  final String? fotoUrl;
  final String papel;
}

class _GrupoBruto {
  const _GrupoBruto({
    required this.id,
    required this.nome,
    required this.categoria,
    required this.liderIds,
    required this.liderDesde,
    required this.diaSemana,
    required this.horario,
    required this.bairro,
    required this.endereco,
    required this.mapaUrl,
    required this.faixaEtaria,
    required this.imagemUrl,
    required this.descricao,
    required this.aceitaNovosMembros,
    required this.membroIds,
  });

  factory _GrupoBruto.fromJson(Map<String, dynamic> json) => _GrupoBruto(
        id: json['id'] as String,
        nome: json['nome'] as String,
        categoria: json['categoria'] as String,
        liderIds: (json['liderIds'] as List).cast<String>(),
        liderDesde: json['liderDesde'] as int,
        diaSemana: json['diaSemana'] as int,
        horario: json['horario'] as String,
        bairro: json['bairro'] as String,
        endereco: json['endereco'] as String,
        mapaUrl: json['mapaUrl'] as String?,
        faixaEtaria: _faixaEtariaFromJson(json['faixaEtaria'] as String),
        imagemUrl: json['imagemUrl'] as String?,
        descricao: json['descricao'] as String,
        aceitaNovosMembros: json['aceitaNovosMembros'] as bool,
        membroIds: (json['membroIds'] as List).cast<String>(),
      );

  final String id;
  final String nome;
  final String categoria;
  final List<String> liderIds;
  final int liderDesde;

  /// 0 = domingo … 6 = sábado. A formatação é responsabilidade da tela.
  final int diaSemana;

  /// "HH:mm" em 24h.
  final String horario;
  final String bairro;
  final String endereco;

  /// Imagem estática do mini-mapa; sem ela, a tela mostra o espaço reservado.
  final String? mapaUrl;
  final FaixaEtaria faixaEtaria;
  final String? imagemUrl;
  final String descricao;
  final bool aceitaNovosMembros;
  final List<String> membroIds;

  _GrupoBruto comMembros(List<String> novosMembroIds) => _GrupoBruto(
        id: id,
        nome: nome,
        categoria: categoria,
        liderIds: liderIds,
        liderDesde: liderDesde,
        diaSemana: diaSemana,
        horario: horario,
        bairro: bairro,
        endereco: endereco,
        mapaUrl: mapaUrl,
        faixaEtaria: faixaEtaria,
        imagemUrl: imagemUrl,
        descricao: descricao,
        aceitaNovosMembros: aceitaNovosMembros,
        membroIds: novosMembroIds,
      );
}

/// Grupo já com as relações resolvidas — é o que as telas consomem.
class Grupo {
  const Grupo({
    required this.id,
    required this.nome,
    required this.categoria,
    required this.liderDesde,
    required this.diaSemana,
    required this.horario,
    required this.bairro,
    required this.endereco,
    required this.mapaUrl,
    required this.faixaEtaria,
    required this.imagemUrl,
    required this.descricao,
    required this.aceitaNovosMembros,
    required this.lideres,
    required this.membros,
    required this.souMembro,
  });

  final String id;
  final String nome;
  final String categoria;
  final int liderDesde;
  final int diaSemana;
  final String horario;
  final String bairro;
  final String endereco;
  final String? mapaUrl;
  final FaixaEtaria faixaEtaria;
  final String? imagemUrl;
  final String descricao;
  final bool aceitaNovosMembros;
  final List<Pessoa> lideres;
  final List<Pessoa> membros;

  /// Se a pessoa logada já é membro (RF-031, variante membro).
  final bool souMembro;
}

const _latenciaSimulada = Duration(milliseconds: 400);

class GruposService {
  List<_GrupoBruto>? _grupos;
  List<Pessoa>? _usuarios;

  /// Solicitações de "Quero Participar" aguardando aprovação do líder (RF-033).
  final List<({String grupoId, String usuarioId})> _solicitacoesPendentes = [];

  Future<List<_GrupoBruto>> _carregarGrupos() async {
    if (_grupos != null) return _grupos!;
    final raw = await rootBundle.loadString('assets/mocks/grupos.json');
    final lista = json.decode(raw) as List<dynamic>;
    _grupos = lista.map((e) => _GrupoBruto.fromJson(e as Map<String, dynamic>)).toList();
    return _grupos!;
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

  /// Resolve as chaves estrangeiras `liderIds`/`membroIds` → registros de
  /// `usuarios`, o mesmo join que a API faria antes de devolver o recurso.
  Future<Grupo> _comRelacoes(_GrupoBruto grupo, String usuarioId) async {
    final lideres = (await Future.wait(grupo.liderIds.map(_resolverPessoa)))
        .whereType<Pessoa>()
        .toList();
    final membros = (await Future.wait(grupo.membroIds.map(_resolverPessoa)))
        .whereType<Pessoa>()
        .toList();
    return Grupo(
      id: grupo.id,
      nome: grupo.nome,
      categoria: grupo.categoria,
      liderDesde: grupo.liderDesde,
      diaSemana: grupo.diaSemana,
      horario: grupo.horario,
      bairro: grupo.bairro,
      endereco: grupo.endereco,
      mapaUrl: grupo.mapaUrl,
      faixaEtaria: grupo.faixaEtaria,
      imagemUrl: grupo.imagemUrl,
      descricao: grupo.descricao,
      aceitaNovosMembros: grupo.aceitaNovosMembros,
      lideres: lideres,
      membros: membros,
      souMembro: grupo.membroIds.contains(usuarioId),
    );
  }

  Future<List<Grupo>> getGrupos({String usuarioId = 'usr_001'}) async {
    final grupos = await _carregarGrupos();
    return Future.wait(grupos.map((g) => _comRelacoes(g, usuarioId)));
  }

  Future<Grupo?> getGrupoPorId(String id, {String usuarioId = 'usr_001'}) async {
    final grupos = await _carregarGrupos();
    for (final grupo in grupos) {
      if (grupo.id == id) return _comRelacoes(grupo, usuarioId);
    }
    return null;
  }

  /// Grupos em que o usuário está vinculado (RF-032: pode ser mais de um).
  /// Alimenta a seção "Meus Grupos" do Perfil (RF-091).
  Future<List<Grupo>> getMeusGrupos(String usuarioId) async {
    final todos = await getGrupos(usuarioId: usuarioId);
    return todos.where((g) => g.souMembro).toList();
  }

  /// Se já existe uma solicitação de "Quero Participar" aguardando aprovação
  /// para este grupo.
  bool temSolicitacaoPendente(String grupoId, {String usuarioId = 'usr_001'}) {
    return _solicitacoesPendentes
        .any((s) => s.grupoId == grupoId && s.usuarioId == usuarioId);
  }

  /// Envio da solicitação "Quero Participar", para aprovação do líder (RF-033).
  Future<void> solicitarParticipacao(String grupoId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final grupos = await _carregarGrupos();
    final grupo = grupos.firstWhere(
      (g) => g.id == grupoId,
      orElse: () => throw Exception('Grupo não encontrado.'),
    );
    if (!grupo.aceitaNovosMembros) {
      throw Exception('Este grupo não está recebendo novos membros no momento.');
    }
    if (!temSolicitacaoPendente(grupoId, usuarioId: usuarioId)) {
      _solicitacoesPendentes.add((grupoId: grupoId, usuarioId: usuarioId));
    }
  }

  /// Saída do grupo — remove a pessoa da lista de membros.
  Future<void> sairDoGrupo(String grupoId, {String usuarioId = 'usr_001'}) async {
    await Future.delayed(_latenciaSimulada);

    final grupos = await _carregarGrupos();
    _grupos = [
      for (final grupo in grupos)
        grupo.id == grupoId
            ? grupo.comMembros(grupo.membroIds.where((id) => id != usuarioId).toList())
            : grupo,
    ];
  }
}

final gruposServiceProvider = Provider<GruposService>((ref) => GruposService());
