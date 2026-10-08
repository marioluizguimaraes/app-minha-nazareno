import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/ministerios_service.dart';

/// Cores por categoria de ministério — reaproveita os tokens já amostrados
/// para categoria de evento (seção 3.1), já que ambos são "pills" de
/// classificação com o mesmo papel visual no Design System. Espelha
/// MINISTERIO_CATEGORIAS de app/src/components/MinisterioCategoriaBadge.tsx.
const ministerioCategorias = {
  CategoriaMinisterio.louvor: (bg: AppColors.categoriaCultoBg, text: AppColors.categoriaCultoText),
  CategoriaMinisterio.midia: (bg: AppColors.categoriaGruposBg, text: AppColors.categoriaGruposText),
  CategoriaMinisterio.recepcao: (bg: AppColors.categoriaJovensBg, text: AppColors.categoriaJovensText),
  CategoriaMinisterio.infantil: (bg: AppColors.categoriaEspecialBg, text: AppColors.categoriaEspecialText),
  CategoriaMinisterio.intercessao: (bg: AppColors.categoriaCultoBg, text: AppColors.categoriaCultoText),
};

/// Pill colorida que identifica a categoria do ministério (usada na Escalação).
/// Espelha app/src/components/MinisterioCategoriaBadge.tsx.
class MinisterioCategoriaBadge extends StatelessWidget {
  const MinisterioCategoriaBadge({super.key, required this.categoria, required this.label});

  final CategoriaMinisterio categoria;
  final String label;

  @override
  Widget build(BuildContext context) {
    final info = ministerioCategorias[categoria]!;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
      decoration: BoxDecoration(color: info.bg, borderRadius: BorderRadius.circular(AppRadius.full)),
      child: Text(
        label,
        style: TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.semibold, color: info.text),
      ),
    );
  }
}
