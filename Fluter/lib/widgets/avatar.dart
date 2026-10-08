import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// Iniciais do primeiro e do último nome. Ex: "Ana Beatriz Souza" → "AS".
String _iniciais(String nome) {
  final partes = nome.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
  if (partes.isEmpty) return '?';
  if (partes.length == 1) return partes.first[0].toUpperCase();
  return (partes.first[0] + partes.last[0]).toUpperCase();
}

/// Avatar circular — Fase 0 do plano.
///
/// Diferente do `ImagemComFallback` (usado em imagens de conteúdo), a
/// ausência de foto de pessoa cai em iniciais, não no ícone genérico: é mais
/// legível e identifica quem é mesmo sem imagem. Espelha
/// app/src/components/Avatar.tsx.
class Avatar extends StatelessWidget {
  const Avatar({super.key, required this.nome, this.fotoUrl, this.size = 48});

  final String nome;
  final String? fotoUrl;

  /// Diâmetro em dp.
  final double size;

  @override
  Widget build(BuildContext context) {
    if (fotoUrl != null) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(size / 2),
        child: Image.network(
          fotoUrl!,
          width: size,
          height: size,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stackTrace) => _Fallback(nome: nome, size: size),
        ),
      );
    }
    return _Fallback(nome: nome, size: size);
  }
}

class _Fallback extends StatelessWidget {
  const _Fallback({required this.nome, required this.size});

  final String nome;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
      child: Text(
        _iniciais(nome),
        style: TextStyle(fontSize: size * 0.36, fontWeight: FontWeight.bold, color: AppColors.accentOlive),
      ),
    );
  }
}
