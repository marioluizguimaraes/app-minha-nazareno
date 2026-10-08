import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/eventos_service.dart';
import '../utils/data.dart';
import 'imagem_com_fallback.dart';

/// Card de evento sobre a imagem, com badge de data (seção 3.4).
/// Usado no carrossel da Home (RF-005) e reaproveitado pela Agenda (Fase 3).
/// Espelha app/src/components/EventoCard.tsx.
class EventoCard extends StatelessWidget {
  const EventoCard({super.key, required this.evento, this.onPressed});

  final Evento evento;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(AppRadius.xl),
      onTap: onPressed,
      child: ImagemComFallback(
        uri: evento.imagemUrl,
        width: 280,
        height: 250,
        borderRadius: BorderRadius.circular(AppRadius.xl),
        iconSize: 36,
        child: Stack(
          children: [
            // Escurece a foto para o texto branco manter contraste (RNF-004).
            Container(color: const Color(0x73061120)),
            Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    width: 60,
                    padding: const EdgeInsets.symmetric(vertical: AppSpacing.sm),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.22),
                      borderRadius: BorderRadius.circular(AppRadius.lg),
                    ),
                    alignment: Alignment.center,
                    child: Column(
                      children: [
                        Text(
                          diaDoMes(evento.dataHora),
                          style: const TextStyle(
                            fontSize: AppFontSize.xxl,
                            fontWeight: AppFontWeight.bold,
                            color: AppColors.white,
                          ),
                        ),
                        Text(
                          mesAbreviado(evento.dataHora),
                          style: const TextStyle(
                            fontSize: AppFontSize.xs,
                            fontWeight: AppFontWeight.semibold,
                            color: AppColors.white,
                            letterSpacing: 1,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        evento.titulo,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: AppFontSize.lg,
                          fontWeight: AppFontWeight.bold,
                          color: AppColors.white,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.xs),
                      _MetaRow(icon: Icons.schedule, text: diaSemanaEHora(evento.dataHora)),
                      const SizedBox(height: AppSpacing.xs),
                      _MetaRow(icon: Icons.location_on_outlined, text: evento.local),
                    ],
                  ),
                ],
              ),
            ),
          ],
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
        Icon(icon, size: 14, color: AppColors.white),
        const SizedBox(width: AppSpacing.sm),
        Expanded(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.white),
          ),
        ),
      ],
    );
  }
}
