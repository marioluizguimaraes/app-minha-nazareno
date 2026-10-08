import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

class SegmentedOption<T> {
  const SegmentedOption({required this.chave, required this.label});

  final T chave;
  final String label;
}

/// Pill dividida em duas ou mais opções — seção 3.4 do Design System.
/// Usada para alternar estados dentro da mesma tela (ex: "Próximos" /
/// "Já realizados" em Meus Eventos). Espelha
/// app/src/components/SegmentedControl.tsx.
class SegmentedControl<T> extends StatelessWidget {
  const SegmentedControl({super.key, required this.opcoes, required this.valor, required this.onChanged});

  final List<SegmentedOption<T>> opcoes;
  final T valor;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(AppRadius.full),
        border: Border.all(color: AppColors.accentOlive, width: 1.5),
        color: AppColors.surfaceCard,
      ),
      clipBehavior: Clip.antiAlias,
      child: Row(
        children: [
          for (final opcao in opcoes)
            Expanded(
              child: InkWell(
                onTap: () => onChanged(opcao.chave),
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
                  alignment: Alignment.center,
                  color: opcao.chave == valor ? AppColors.accentOlive : AppColors.transparent,
                  child: Text(
                    opcao.label,
                    style: TextStyle(
                      fontSize: AppFontSize.md,
                      fontWeight: AppFontWeight.semibold,
                      color: opcao.chave == valor ? AppColors.white : AppColors.textPrimary,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
