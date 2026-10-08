import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Categorias usadas tanto na notificação recebida quanto nas preferências
/// (RF-073). Espelha app/src/services/notificacoesService.ts.
enum CategoriaNotificacao { eventos, avisos, dizimos, grupos, estudos, aoVivo }

CategoriaNotificacao _categoriaFromJson(String value) =>
    CategoriaNotificacao.values.firstWhere((v) => v.name == value);

/// Tipo de conteúdo referenciado pela notificação — mais específico que a
/// `categoria`, porque uma categoria (ex: "estudos") pode apontar para mais
/// de um tipo de tela (devocional, série ou pregação).
enum TipoConteudoNotificacao { evento, aviso, grupo, devocional, serie, pregacao, contribuicao }

TipoConteudoNotificacao? _tipoConteudoFromJson(String? value) =>
    value == null ? null : TipoConteudoNotificacao.values.firstWhere((v) => v.name == value);

class Notificacao {
  const Notificacao({
    required this.id,
    required this.titulo,
    required this.mensagem,
    required this.categoria,
    required this.dataHora,
    required this.lida,
    required this.tipoConteudo,
    required this.conteudoId,
  });

  factory Notificacao.fromJson(Map<String, dynamic> json) => Notificacao(
        id: json['id'] as String,
        titulo: json['titulo'] as String,
        mensagem: json['mensagem'] as String,
        categoria: _categoriaFromJson(json['categoria'] as String),
        dataHora: json['dataHora'] as String,
        lida: json['lida'] as bool,
        tipoConteudo: _tipoConteudoFromJson(json['tipoConteudo'] as String?),
        conteudoId: json['conteudoId'] as String?,
      );

  final String id;
  final String titulo;
  final String mensagem;
  final CategoriaNotificacao categoria;

  /// ISO 8601 — a formatação para exibição é responsabilidade da tela.
  final String dataHora;
  final bool lida;

  /// `null` quando a notificação não tem um conteúdo específico para abrir.
  final TipoConteudoNotificacao? tipoConteudo;

  /// Chave estrangeira do conteúdo referenciado (ex: `evt_002`, `avs_002`).
  final String? conteudoId;

  Notificacao copyWith({bool? lida}) => Notificacao(
        id: id,
        titulo: titulo,
        mensagem: mensagem,
        categoria: categoria,
        dataHora: dataHora,
        lida: lida ?? this.lida,
        tipoConteudo: tipoConteudo,
        conteudoId: conteudoId,
      );
}

class PreferenciasNotificacao {
  const PreferenciasNotificacao({required this.categorias, required this.push, required this.email});

  factory PreferenciasNotificacao.fromJson(Map<String, dynamic> json) {
    final categoriasJson = json['categorias'] as Map<String, dynamic>;
    final canaisJson = json['canais'] as Map<String, dynamic>;
    return PreferenciasNotificacao(
      categorias: {
        for (final c in CategoriaNotificacao.values) c: categoriasJson[c.name] as bool,
      },
      push: canaisJson['push'] as bool,
      email: canaisJson['email'] as bool,
    );
  }

  final Map<CategoriaNotificacao, bool> categorias;
  final bool push;
  final bool email;

  PreferenciasNotificacao copyWith({
    Map<CategoriaNotificacao, bool>? categorias,
    bool? push,
    bool? email,
  }) =>
      PreferenciasNotificacao(
        categorias: categorias ?? this.categorias,
        push: push ?? this.push,
        email: email ?? this.email,
      );
}

const _latenciaSimulada = Duration(milliseconds: 400);

class NotificacoesService {
  List<Notificacao>? _notificacoes;
  PreferenciasNotificacao? _preferencias;

  Future<List<Notificacao>> _carregarNotificacoes() async {
    if (_notificacoes != null) return _notificacoes!;
    final raw = await rootBundle.loadString('assets/mocks/notificacoes.json');
    final lista = json.decode(raw) as List<dynamic>;
    _notificacoes = lista.map((e) => Notificacao.fromJson(e as Map<String, dynamic>)).toList();
    return _notificacoes!;
  }

  Future<PreferenciasNotificacao> _carregarPreferencias() async {
    if (_preferencias != null) return _preferencias!;
    final raw = await rootBundle.loadString('assets/mocks/preferencias-notificacao.json');
    _preferencias = PreferenciasNotificacao.fromJson(json.decode(raw) as Map<String, dynamic>);
    return _preferencias!;
  }

  Future<List<Notificacao>> getNotificacoes() async {
    final lista = List<Notificacao>.from(await _carregarNotificacoes());
    lista.sort((a, b) => b.dataHora.compareTo(a.dataHora));
    return lista;
  }

  /// Contador do sino no header da Home (RF-002).
  Future<int> getQuantidadeNaoLidas() async {
    final lista = await getNotificacoes();
    return lista.where((n) => !n.lida).length;
  }

  /// Marca uma notificação como lida ao ser tocada (RF-072).
  Future<void> marcarComoLida(String id) async {
    final lista = await _carregarNotificacoes();
    _notificacoes = [
      for (final n in lista) n.id == id ? n.copyWith(lida: true) : n,
    ];
  }

  /// Ação "Marcar todas como lidas" (RF-072).
  Future<void> marcarTodasComoLidas() async {
    await Future.delayed(_latenciaSimulada);
    final lista = await _carregarNotificacoes();
    _notificacoes = [for (final n in lista) n.copyWith(lida: true)];
  }

  /// Preferências de notificação por categoria e canal (RF-073).
  Future<PreferenciasNotificacao> getPreferencias() async {
    await Future.delayed(_latenciaSimulada);
    return _carregarPreferencias();
  }

  Future<PreferenciasNotificacao> salvarPreferencias(PreferenciasNotificacao novas) async {
    await Future.delayed(_latenciaSimulada);
    _preferencias = novas;
    return novas;
  }
}

final notificacoesServiceProvider = Provider<NotificacoesService>((ref) => NotificacoesService());
