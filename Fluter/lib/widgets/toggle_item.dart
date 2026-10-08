import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import 'toggle.dart';

/// Linha de preferência com ícone circular, título/descrição e um `Toggle`
/// à direita — usada nas Preferências de Notificação (RF-073). Espelha
/// app/src/components/ToggleItem.tsx.
class ToggleItem extends StatelessWidget {
  const ToggleItem({
    super.key,
    required this.label,
    required this.descricao,
    required this.icon,
    required this.value,
    required this.onChanged,
    this.ultimo = false,
  });

  final String label;
  final String descricao;
  final IconData icon;
  final bool value;
  final ValueChanged<bool> onChanged;

  /// Oculta a linha divisória no último item do grupo.
  final bool ultimo;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
      decoration: BoxDecoration(
        border: ultimo ? null : const Border(bottom: BorderSide(color: AppColors.divider)),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            alignment: Alignment.center,
            decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
            child: Icon(icon, size: 20, color: AppColors.accentOlive),
          ),
          const SizedBox(width: AppSpacing.lg),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: AppFontSize.md,
                    fontWeight: AppFontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
                Text(descricao, style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
              ],
            ),
          ),
          AppToggle(value: value, onChanged: onChanged),
        ],
      ),
    );
  }
}
