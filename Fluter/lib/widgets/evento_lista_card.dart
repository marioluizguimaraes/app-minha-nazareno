import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/eventos_service.dart';
import '../utils/data.dart';
import 'categoria_badge.dart';
import 'imagem_com_fallback.dart';

/// `agenda` mostra a categoria; `confirmado` mostra o selo de presença.
enum EventoListaCardVariant { agenda, confirmado }

/// Card horizontal de evento: miniatura + título + data e local.
/// Usado na listagem da Agenda (RF-020) e em Meus Eventos (RF-024).
/// Espelha app/src/components/EventoListaCard.tsx.
class EventoListaCard extends StatelessWidget {
  const EventoListaCard({
    super.key,
    required this.evento,
    this.onPressed,
    this.variant = EventoListaCardVariant.agenda,
    this.rodape,
  });

  final EventoComPresenca evento;
  final VoidCallback? onPressed;
  final EventoListaCardVariant variant;

  /// Ação exibida no rodapé do card (ex: cancelar presença).
  final Widget? rodape;

  @override
  Widget build(BuildContext context) {
    final isAgenda = variant == EventoListaCardVariant.agenda;
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: AppColors.surfaceCard,
        borderRadius: BorderRadius.circular(AppRadius.xl),
        boxShadow: [
          BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 8, offset: const Offset(0, 2)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          InkWell(
            onTap: onPressed,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ImagemComFallback(
                  uri: evento.imagemUrl,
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
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              evento.titulo,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: AppFontSize.lg,
                                fontWeight: AppFontWeight.bold,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ),
                          const SizedBox(width: AppSpacing.md),
                          if (isAgenda)
                            CategoriaBadge(categoria: evento.categoria)
                          else
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.md,
                                vertical: AppSpacing.sm,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.categoriaCultoBg,
                                borderRadius: BorderRadius.circular(AppRadius.full),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: const [
                                  Icon(Icons.check_circle, size: 16, color: AppColors.accentOlive),
                                  SizedBox(width: AppSpacing.xs),
                                  Text(
                                    'Confirmado',
                                    style: TextStyle(
                                      fontSize: AppFontSize.xs,
                                      fontWeight: AppFontWeight.semibold,
                                      color: AppColors.categoriaCultoText,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      _MetaRow(
                        icon: Icons.calendar_today_outlined,
                        text: isAgenda ? dataPorExtenso(evento.dataHora) : diaSemanaEHora(evento.dataHora),
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      _MetaRow(icon: Icons.location_on_outlined, text: evento.local),
                    ],
                  ),
                ),
              ],
            ),
          ),
          if (rodape != null) ...[
            const SizedBox(height: AppSpacing.lg),
            Container(
              padding: const EdgeInsets.only(top: AppSpacing.lg),
              decoration: const BoxDecoration(
                border: Border(top: BorderSide(color: AppColors.divider)),
              ),
              child: rodape,
            ),
          ],
        ],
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
