import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// Pill de filtro ou valor rápido, com estado ativo/inativo.
/// Espelha app/src/components/Chip.tsx.
class AppChip extends StatelessWidget {
  const AppChip({super.key, required this.label, this.onPressed, this.ativo = false});

  final String label;
  final VoidCallback? onPressed;
  final bool ativo;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: ativo ? AppColors.accentOlive : AppColors.iconBg,
      borderRadius: BorderRadius.circular(AppRadius.full),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.full),
        onTap: onPressed,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.md),
          child: Text(
            label,
            style: TextStyle(
              fontSize: AppFontSize.sm,
              fontWeight: AppFontWeight.semibold,
              color: ativo ? AppColors.white : AppColors.textPrimary,
            ),
          ),
        ),
      ),
    );
  }
}
