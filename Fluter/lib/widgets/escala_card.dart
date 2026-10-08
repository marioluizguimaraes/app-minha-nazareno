import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/ministerios_service.dart';
import '../utils/data.dart';
import 'ministerio_categoria_badge.dart';

class _StatusInfo {
  const _StatusInfo(this.label, this.icon, this.color);

  final String label;
  final IconData icon;
  final Color color;
}

const _statusInfo = {
  StatusEscala.confirmado: _StatusInfo('Confirmado', Icons.check_circle, AppColors.accentOlive),
  StatusEscala.aguardandoConfirmacao: _StatusInfo('Aguardando confirmação', Icons.access_time, AppColors.accentGold),
  StatusEscala.indisponivel: _StatusInfo('Indisponível', Icons.cancel, AppColors.accentNotification),
};

/// Card de escala de serviço — Minha Escalação (RF-106, RF-107, RF-108).
/// Borda esquerda colorida por ministério, função exibida quando houver, e
/// ações para confirmar presença ou avisar indisponibilidade. Espelha
/// app/src/components/EscalaCard.tsx.
class EscalaCard extends StatelessWidget {
  const EscalaCard({
    super.key,
    required this.escala,
    this.onConfirmar,
    this.onAvisarIndisponibilidade,
    this.salvando = false,
  });

  final Escala escala;
  final VoidCallback? onConfirmar;
  final VoidCallback? onAvisarIndisponibilidade;
  final bool salvando;

  @override
  Widget build(BuildContext context) {
    final status = _statusInfo[escala.status]!;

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
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          MinisterioCategoriaBadge(categoria: escala.ministerio.categoria, label: escala.ministerio.categoriaLabel),
          const SizedBox(height: AppSpacing.sm),
          Text(
            diaSemanaEDataEHora(escala.dataHora),
            style: const TextStyle(fontSize: AppFontSize.lg, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              const Icon(Icons.person_outline, size: 16, color: AppColors.textSecondary),
              const SizedBox(width: AppSpacing.sm),
              Text('Função: ${escala.funcao}', style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Icon(status.icon, size: 16, color: status.color),
              const SizedBox(width: AppSpacing.xs),
              Text(
                status.label,
                style: TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.semibold, color: status.color),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: Opacity(
                  opacity: salvando ? 0.5 : 1,
                  child: Material(
                    color: AppColors.accentOlive,
                    borderRadius: BorderRadius.circular(AppRadius.full),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(AppRadius.full),
                      onTap: salvando ? null : onConfirmar,
                      child: const SizedBox(
                        height: 40,
                        child: Center(
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.check_circle_outline, size: 16, color: AppColors.white),
                              SizedBox(width: AppSpacing.xs),
                              Text(
                                'Confirmar presença',
                                style: TextStyle(fontSize: AppFontSize.xs, fontWeight: AppFontWeight.bold, color: AppColors.white),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Opacity(
                  opacity: salvando ? 0.5 : 1,
                  child: Container(
                    height: 40,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(AppRadius.full),
                      border: Border.all(color: AppColors.border, width: 1.5),
                    ),
                    child: Material(
                      color: AppColors.transparent,
                      borderRadius: BorderRadius.circular(AppRadius.full),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(AppRadius.full),
                        onTap: salvando ? null : onAvisarIndisponibilidade,
                        child: const Center(
                          child: Text(
                            'Avisar indisponibilidade',
                            style: TextStyle(fontSize: AppFontSize.xs, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
