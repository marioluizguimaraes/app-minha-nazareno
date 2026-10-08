import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/avisos_service.dart';
import '../utils/data.dart';
import 'imagem_com_fallback.dart';

/// Card de destaque maior para o aviso mais recente/urgente (RF-070).
/// Espelha app/src/components/AvisoDestaqueCard.tsx.
class AvisoDestaqueCard extends StatelessWidget {
  const AvisoDestaqueCard({super.key, required this.aviso, this.onPressed});

  final Aviso aviso;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surfaceCard,
      borderRadius: BorderRadius.circular(AppRadius.xl),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onPressed,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ImagemComFallback(
              uri: aviso.imagemUrl,
              height: 200,
              iconSize: 40,
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Align(
                  alignment: Alignment.topLeft,
                  child: aviso.urgente
                      ? Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpacing.lg,
                            vertical: AppSpacing.sm,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.accentNotification,
                            borderRadius: BorderRadius.circular(AppRadius.lg),
                          ),
                          child: const Text(
                            'URGENTE',
                            style: TextStyle(
                              fontSize: AppFontSize.xs,
                              fontWeight: AppFontWeight.semibold,
                              letterSpacing: 0.5,
                              color: AppColors.white,
                            ),
                          ),
                        )
                      : const SizedBox.shrink(),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(AppSpacing.xl),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    aviso.titulo,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: AppFontSize.xl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    aviso.resumo,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: AppFontSize.md,
                      color: AppColors.textSecondary,
                      height: 22 / 16,
                    ),
                  ),
                  if (aviso.prazoLimite != null) ...[
                    const SizedBox(height: AppSpacing.sm),
                    Row(
                      children: [
                        const Icon(Icons.calendar_today_outlined, size: 16, color: AppColors.textSecondary),
                        const SizedBox(width: AppSpacing.sm),
                        Text(
                          'Até ${diaEMesPorExtenso(aviso.prazoLimite!)}',
                          style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
