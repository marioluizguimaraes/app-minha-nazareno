import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/avisos_service.dart';
import 'aviso_categoria_badge.dart';
import 'imagem_com_fallback.dart';

/// Linha da Listagem de Avisos: thumbnail quadrada + título + resumo +
/// categoria. Diferente do `AvisoItem` (usado na Home, mais compacto e sem
/// badge de categoria) — aqui a listagem tem espaço para o contexto
/// completo. Espelha app/src/components/AvisoListaCard.tsx.
class AvisoListaCard extends StatelessWidget {
  const AvisoListaCard({super.key, required this.aviso, this.onPressed});

  final Aviso aviso;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surfaceCard,
      borderRadius: BorderRadius.circular(AppRadius.xl),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.xl),
        onTap: onPressed,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              ImagemComFallback(
                uri: aviso.imagemUrl,
                width: 60,
                height: 60,
                borderRadius: BorderRadius.circular(AppRadius.lg),
                iconSize: 26,
              ),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      aviso.titulo,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: AppFontSize.md,
                        fontWeight: AppFontWeight.semibold,
                        color: AppColors.textPrimary,
                      ),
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
              const SizedBox(width: AppSpacing.lg),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  AvisoCategoriaBadge(categoria: aviso.categoria),
                  const SizedBox(height: AppSpacing.sm),
                  const Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
