import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/notificacoes_service.dart';
import '../utils/data.dart';

const _iconesCategoria = {
  CategoriaNotificacao.eventos: Icons.calendar_today_outlined,
  CategoriaNotificacao.avisos: Icons.campaign_outlined,
  CategoriaNotificacao.dizimos: Icons.favorite_outline,
  CategoriaNotificacao.grupos: Icons.people_outline,
  CategoriaNotificacao.estudos: Icons.menu_book_outlined,
  CategoriaNotificacao.aoVivo: Icons.play_arrow_outlined,
};

/// Card de notificação — Central de Notificações (RF-072).
/// Distinção visual clara entre lida/não lida: a não lida ganha fundo branco
/// com sombra e o indicador (bolinha) de status; a lida fica com o fundo
/// neutro, sem destaque. Espelha app/src/components/NotificacaoItem.tsx.
class NotificacaoItem extends StatelessWidget {
  const NotificacaoItem({super.key, required this.notificacao, this.mostrarDia = false, this.onPressed});

  final Notificacao notificacao;

  /// "Hoje" mostra hora curta ("09:15"); os demais períodos, dia + hora ("Ter • 21:10").
  final bool mostrarDia;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final naoLida = !notificacao.lida;
    // Só faz sentido sinalizar "abrir" quando a notificação de fato aponta
    // para um conteúdo navegável (evento, aviso, grupo, estudo ou histórico).
    final navegavel = notificacao.tipoConteudo != null;

    return Material(
      color: naoLida ? AppColors.surfaceCard : AppColors.divider,
      borderRadius: BorderRadius.circular(AppRadius.xl),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.xl),
        onTap: onPressed,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 44,
                height: 44,
                alignment: Alignment.center,
                decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
                child: Icon(_iconesCategoria[notificacao.categoria], size: 22, color: AppColors.accentOlive),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      notificacao.titulo,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: AppFontSize.md,
                        fontWeight: naoLida ? AppFontWeight.bold : AppFontWeight.medium,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.xs),
                    Text(
                      notificacao.mensagem,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary, height: 19 / 14),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Row(
                    children: [
                      if (naoLida) ...[
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(color: AppColors.accentOlive, shape: BoxShape.circle),
                        ),
                        const SizedBox(width: AppSpacing.sm),
                      ],
                      Text(
                        mostrarDia ? diaAbreviadoEHora(notificacao.dataHora) : horaHHMM(notificacao.dataHora),
                        style: const TextStyle(fontSize: AppFontSize.xs, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  if (navegavel) const Icon(Icons.chevron_right, size: 16, color: AppColors.textSecondary),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
