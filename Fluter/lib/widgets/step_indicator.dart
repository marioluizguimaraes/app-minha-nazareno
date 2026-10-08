import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// Indicador de progresso em etapas — seção 3.4 do Design System. Usado no
/// fluxo de Cadastro (Dados → Contato → Segurança).
/// Espelha app/src/components/StepIndicator.tsx.
class StepIndicator extends StatelessWidget {
  const StepIndicator({super.key, required this.steps, required this.currentStep});

  /// Rótulos das etapas, na ordem.
  final List<String> steps;

  /// Índice (base 0) da etapa atual. Etapas anteriores aparecem com check.
  final int currentStep;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        for (var index = 0; index < steps.length; index++) ...[
          if (index > 0) const SizedBox(width: AppSpacing.md),
          Expanded(child: _Item(
            label: steps[index],
            isDone: index < currentStep,
            isActive: index == currentStep,
          )),
        ],
      ],
    );
  }
}

class _Item extends StatelessWidget {
  const _Item({required this.label, required this.isDone, required this.isActive});

  final String label;
  final bool isDone;
  final bool isActive;

  @override
  Widget build(BuildContext context) {
    final isFilled = isDone || isActive;
    return Column(
      children: [
        Container(
          width: double.infinity,
          height: 9,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: isFilled ? AppColors.accentOlive : AppColors.stepInactive,
            borderRadius: BorderRadius.circular(AppRadius.full),
          ),
          child: isDone
              ? const Icon(Icons.check, size: 12, color: AppColors.textOnDark)
              : null,
        ),
        const SizedBox(height: AppSpacing.sm),
        Text(
          label,
          style: TextStyle(
            fontSize: AppFontSize.sm,
            fontWeight: isActive ? AppFontWeight.semibold : FontWeight.normal,
            color: isActive ? AppColors.accentOlive : AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}
