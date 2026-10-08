import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/ministerios_service.dart';
import '../utils/data.dart';
import 'imagem_com_fallback.dart';

/// Card horizontal de ministério: miniatura + nome + líder e dias de
/// atuação. O selo à direita indica se a pessoa já serve aqui (RF-101) ou
/// se o ministério está aceitando novos voluntários (RF-100). Espelha
/// app/src/components/MinisterioListaCard.tsx.
class MinisterioListaCard extends StatelessWidget {
  const MinisterioListaCard({super.key, required this.ministerio, this.onPressed});

  final Ministerio ministerio;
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
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ImagemComFallback(
                uri: ministerio.imagemUrl,
                width: 88,
                height: 88,
                borderRadius: BorderRadius.circular(AppRadius.lg),
                iconSize: 28,
              ),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      ministerio.nome,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: AppFontSize.lg,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    if (ministerio.souVoluntario)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.xs),
                        decoration: BoxDecoration(
                          color: AppColors.categoriaCultoBg,
                          borderRadius: BorderRadius.circular(AppRadius.full),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: const [
                            Icon(Icons.check_circle, size: 14, color: AppColors.accentOlive),
                            SizedBox(width: AppSpacing.xs),
                            Text(
                              'Você serve aqui',
                              style: TextStyle(
                                fontSize: AppFontSize.xs,
                                fontWeight: AppFontWeight.semibold,
                                color: AppColors.accentOlive,
                              ),
                            ),
                          ],
                        ),
                      )
                    else
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.xs),
                        decoration: BoxDecoration(
                          color: AppColors.iconBg,
                          borderRadius: BorderRadius.circular(AppRadius.full),
                        ),
                        child: Text(
                          ministerio.aceitaNovosVoluntarios ? 'Vagas abertas' : 'Sem vagas no momento',
                          style: const TextStyle(
                            fontSize: AppFontSize.xs,
                            fontWeight: AppFontWeight.semibold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                    const SizedBox(height: AppSpacing.sm),
                    _MetaRow(icon: Icons.person_outline, text: 'Líder: ${ministerio.lider.nome}'),
                    const SizedBox(height: AppSpacing.sm),
                    _MetaRow(icon: Icons.calendar_today_outlined, text: diasAtuacaoPorExtenso(ministerio.diasAtuacao)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _MetaRow extends StatelessWidget {
  const _MetaRow({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 16, color: AppColors.textSecondary),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
          ),
        ),
      ],
    );
  }
}
