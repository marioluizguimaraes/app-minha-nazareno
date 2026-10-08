import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/avisos_service.dart';
import 'imagem_com_fallback.dart';

/// Linha compacta de aviso: thumbnail circular + título + resumo.
/// Usada na Home (RF-006) e reaproveitada pela Listagem de Avisos (Fase 8).
/// Espelha app/src/components/AvisoItem.tsx.
class AvisoItem extends StatelessWidget {
  const AvisoItem({super.key, required this.aviso, this.onPressed, this.ultimo = false});

  final Aviso aviso;
  final VoidCallback? onPressed;

  /// Oculta a linha divisória no último item da lista.
  final bool ultimo;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onPressed,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
        decoration: BoxDecoration(
          border: ultimo ? null : const Border(bottom: BorderSide(color: AppColors.divider)),
        ),
        child: Row(
          children: [
            ImagemComFallback(
              uri: aviso.imagemUrl,
              width: 56,
              height: 56,
              borderRadius: BorderRadius.circular(AppRadius.full),
              iconSize: 22,
            ),
            const SizedBox(width: AppSpacing.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          aviso.titulo,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: AppFontSize.md,
                            fontWeight: AppFontWeight.semibold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                      if (aviso.urgente) ...[
                        const SizedBox(width: AppSpacing.sm),
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(
                            color: AppColors.accentNotification,
                            shape: BoxShape.circle,
                          ),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    aviso.resumo,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: AppFontSize.sm,
                      color: AppColors.textSecondary,
                      height: 20 / 14,
                    ),
                  ),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
          ],
        ),
      ),
    );
  }
}
