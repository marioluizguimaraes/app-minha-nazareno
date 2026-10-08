import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/conteudo_institucional.dart';
import '../../core/constants/spacing.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';

/// Termos de Uso (RF-093) — conteúdo institucional estático. Espelha
/// app/src/screens/TermosUsoScreen.tsx.
class TermosUsoScreen extends StatelessWidget {
  const TermosUsoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.lg),
          children: [
            const Align(alignment: Alignment.centerLeft, child: BrandBadge()),
            const SizedBox(height: AppSpacing.lg),
            Row(
              children: [
                AppBackButton(onPressed: () => context.pop()),
                const SizedBox(width: AppSpacing.lg),
                const Expanded(
                  child: Text(
                    'Termos de Uso',
                    style: TextStyle(fontSize: AppFontSize.xxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
              child: Text(
                'Atualizado em ${termosDeUso.atualizadoEm}',
                style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
              ),
            ),
            for (final secao in termosDeUso.secoes)
              Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.xl),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      secao.titulo,
                      style: const TextStyle(fontSize: AppFontSize.lg, fontWeight: AppFontWeight.semibold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Text(
                      secao.texto,
                      style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary, height: 24 / 16),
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
