import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// As 2 categorias reais do aviso — "Urgente" é um recorte por `urgente`,
/// não uma terceira categoria. Espelha app/src/services/avisosService.ts.
enum CategoriaAviso { campanhas, institucional }

CategoriaAviso _categoriaAvisoFromJson(String value) =>
    CategoriaAviso.values.firstWhere((v) => v.name == value);

class ContatoAviso {
  const ContatoAviso({required this.label, required this.telefone, required this.horarioAtendimento});

  factory ContatoAviso.fromJson(Map<String, dynamic> json) => ContatoAviso(
        label: json['label'] as String,
        telefone: json['telefone'] as String,
        horarioAtendimento: json['horarioAtendimento'] as String,
      );

  final String label;
  final String telefone;
  final String horarioAtendimento;
}

class CtaAviso {
  const CtaAviso({required this.label});

  factory CtaAviso.fromJson(Map<String, dynamic> json) => CtaAviso(label: json['label'] as String);

  final String label;
}

class Aviso {
  const Aviso({
    required this.id,
    required this.titulo,
    required this.categoria,
    required this.urgente,
    required this.resumo,
    required this.conteudo,
    required this.imagemUrl,
    required this.dataPublicacao,
    required this.prazoLimite,
    required this.localEvento,
    required this.dataHoraEvento,
    required this.contato,
    required this.cta,
  });

  factory Aviso.fromJson(Map<String, dynamic> json) => Aviso(
        id: json['id'] as String,
        titulo: json['titulo'] as String,
        categoria: _categoriaAvisoFromJson(json['categoria'] as String),
        urgente: json['urgente'] as bool,
        resumo: json['resumo'] as String,
        conteudo: json['conteudo'] as String,
        imagemUrl: json['imagemUrl'] as String?,
        dataPublicacao: json['dataPublicacao'] as String,
        prazoLimite: json['prazoLimite'] as String?,
        localEvento: json['localEvento'] as String?,
        dataHoraEvento: json['dataHoraEvento'] as String?,
        contato: json['contato'] == null
            ? null
            : ContatoAviso.fromJson(json['contato'] as Map<String, dynamic>),
        cta: json['cta'] == null ? null : CtaAviso.fromJson(json['cta'] as Map<String, dynamic>),
      );

  final String id;
  final String titulo;
  final CategoriaAviso categoria;
  final bool urgente;
  final String resumo;
  final String conteudo;
  final String? imagemUrl;

  /// ISO 8601.
  final String dataPublicacao;

  /// ISO 8601 (só data). `null` quando o aviso não tem prazo.
  final String? prazoLimite;
  final String? localEvento;

  /// ISO 8601. `null` quando o aviso não se refere a um horário específico.
  final String? dataHoraEvento;
  final ContatoAviso? contato;

  /// Call-to-action do detalhe (RF-071), ex: "Quero me Inscrever". `null` = sem CTA.
  final CtaAviso? cta;
}

class AvisosService {
  List<Aviso>? _cache;

  Future<List<Aviso>> _mocks() async {
    if (_cache != null) return _cache!;
    final raw = await rootBundle.loadString('assets/mocks/avisos.json');
    final lista = json.decode(raw) as List<dynamic>;
    _cache = lista.map((e) => Aviso.fromJson(e as Map<String, dynamic>)).toList();
    return _cache!;
  }

  Future<List<Aviso>> getAvisos() => _mocks();

  Future<Aviso?> getAvisoPorId(String id) async {
    final avisos = await getAvisos();
    for (final aviso in avisos) {
      if (aviso.id == id) return aviso;
    }
    return null;
  }

  /// Avisos ativos, urgentes primeiro e depois por data de publicação (RF-070).
  Future<List<Aviso>> getAvisosOrdenados() async {
    final avisos = List<Aviso>.from(await getAvisos());
    avisos.sort((a, b) {
      if (a.urgente != b.urgente) return a.urgente ? -1 : 1;
      return b.dataPublicacao.compareTo(a.dataPublicacao);
    });
    return avisos;
  }

  /// Avisos mais recentes primeiro, urgentes no topo — usado na Home (RF-006).
  Future<List<Aviso>> getAvisosRecentes({int? limite}) async {
    final ordenados = await getAvisosOrdenados();
    return limite != null ? ordenados.take(limite).toList() : ordenados;
  }

  /// Aviso de destaque da listagem: o mais recente/urgente (RF-070).
  Future<Aviso?> getAvisoDestaque() async {
    final ordenados = await getAvisosOrdenados();
    return ordenados.isEmpty ? null : ordenados.first;
  }
}

final avisosServiceProvider = Provider<AvisosService>((ref) => AvisosService());
