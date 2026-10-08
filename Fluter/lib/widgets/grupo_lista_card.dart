import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/grupos_service.dart';
import '../utils/data.dart';
import 'imagem_com_fallback.dart';

/// Rótulo do selo de faixa etária/público — amostrado do protótipo da listagem.
/// Espelha FAIXAS_ETARIAS de app/src/components/GrupoListaCard.tsx.
const faixasEtarias = {
  FaixaEtaria.geral: 'Todas idades',
  FaixaEtaria.casais: 'Casais',
  FaixaEtaria.jovens: 'Jovens',
  FaixaEtaria.mulheres: 'Mulheres',
};

/// Card horizontal de pequeno grupo: miniatura + nome + líder, horário e
/// bairro. Usado na listagem de Pequenos Grupos (RF-030). Espelha
/// app/src/components/GrupoListaCard.tsx.
class GrupoListaCard extends StatelessWidget {
  const GrupoListaCard({super.key, required this.grupo, this.onPressed});

  final Grupo grupo;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final rotuloLider = grupo.lideres.length > 1 ? 'Líderes' : 'Líder';
    final nomesLideres = grupo.lideres.map((l) => l.nome).join(' e ');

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
                uri: grupo.imagemUrl,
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
                            grupo.nome,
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
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.xs),
                          decoration: BoxDecoration(
                            color: AppColors.iconBg,
                            borderRadius: BorderRadius.circular(AppRadius.full),
                          ),
                          child: Text(
                            faixasEtarias[grupo.faixaEtaria]!,
                            style: const TextStyle(
                              fontSize: AppFontSize.xs,
                              fontWeight: AppFontWeight.semibold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    _MetaRow(icon: Icons.person_outline, text: '$rotuloLider: $nomesLideres'),
                    const SizedBox(height: AppSpacing.sm),
                    _MetaRow(icon: Icons.calendar_today_outlined, text: recorrenciaSemanal(grupo.diaSemana, grupo.horario)),
                    const SizedBox(height: AppSpacing.sm),
                    _MetaRow(icon: Icons.location_on_outlined, text: grupo.bairro),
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
