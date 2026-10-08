import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/avisos_service.dart';

/// Rótulo por categoria — as 2 categorias reais do aviso (RF-070).
/// Espelha CATEGORIAS_AVISO de app/src/components/AvisoCategoriaBadge.tsx.
const categoriasAviso = {
  CategoriaAviso.campanhas: (label: 'Campanha', plural: 'Campanhas'),
  CategoriaAviso.institucional: (label: 'Institucional', plural: 'Institucional'),
};

/// Pill neutra com a categoria do aviso.
/// Espelha app/src/components/AvisoCategoriaBadge.tsx.
class AvisoCategoriaBadge extends StatelessWidget {
  const AvisoCategoriaBadge({super.key, required this.categoria});

  final CategoriaAviso categoria;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
      decoration: BoxDecoration(color: AppColors.iconBg, borderRadius: BorderRadius.circular(AppRadius.full)),
      child: Text(
        categoriasAviso[categoria]!.label,
        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textPrimary),
      ),
    );
  }
}
