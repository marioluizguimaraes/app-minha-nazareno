import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Espelha app/src/services/versiculosService.ts.
class Versiculo {
  const Versiculo({
    required this.id,
    required this.texto,
    required this.referencia,
    required this.imagemUrl,
    required this.data,
  });

  factory Versiculo.fromJson(Map<String, dynamic> json) => Versiculo(
        id: json['id'] as String,
        texto: json['texto'] as String,
        referencia: json['referencia'] as String,
        imagemUrl: json['imagemUrl'] as String?,
        data: json['data'] as String,
      );

  final String id;
  final String texto;
  final String referencia;
  final String? imagemUrl;

  /// ISO 8601 (só data) — dia a que o versículo se refere.
  final String data;
}

class VersiculosService {
  List<Versiculo>? _cache;

  /// Carrossel "Palavra do Dia" (RF-003).
  /// Entidade própria, separada de devocionais/estudos (RF-050+).
  Future<List<Versiculo>> getPalavraDoDia() async {
    if (_cache != null) return _cache!;
    final raw = await rootBundle.loadString('assets/mocks/versiculos.json');
    final lista = json.decode(raw) as List<dynamic>;
    _cache = lista.map((e) => Versiculo.fromJson(e as Map<String, dynamic>)).toList();
    return _cache!;
  }
}

final versiculosServiceProvider = Provider<VersiculosService>((ref) => VersiculosService());
