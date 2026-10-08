import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/eventos_service.dart';

class _InfoCategoria {
  const _InfoCategoria(this.label, this.plural, this.bg, this.text);

  final String label;
  final String plural;
  final Color bg;
  final Color text;
}

/// Rótulo e cores por categoria — valores amostrados do protótipo da Agenda.
/// Espelha CATEGORIAS de app/src/components/CategoriaBadge.tsx.
const categorias = {
  CategoriaEvento.culto:
      _InfoCategoria('Cultos', 'Cultos', AppColors.categoriaCultoBg, AppColors.categoriaCultoText),
  CategoriaEvento.jovens: _InfoCategoria(
      'Jovens', 'Jovens', AppColors.categoriaJovensBg, AppColors.categoriaJovensText),
  CategoriaEvento.especial: _InfoCategoria(
      'Especiais', 'Especiais', AppColors.categoriaEspecialBg, AppColors.categoriaEspecialText),
  CategoriaEvento.grupos: _InfoCategoria(
      'Grupos', 'Grupos', AppColors.categoriaGruposBg, AppColors.categoriaGruposText),
};

/// Pill colorida que identifica a categoria do evento (RF-020).
/// Espelha app/src/components/CategoriaBadge.tsx.
class CategoriaBadge extends StatelessWidget {
  const CategoriaBadge({super.key, required this.categoria});

  final CategoriaEvento categoria;

  @override
  Widget build(BuildContext context) {
    final info = categorias[categoria]!;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
      decoration: BoxDecoration(color: info.bg, borderRadius: BorderRadius.circular(AppRadius.full)),
      child: Text(
        info.label,
        style: TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.semibold, color: info.text),
      ),
    );
  }
}
