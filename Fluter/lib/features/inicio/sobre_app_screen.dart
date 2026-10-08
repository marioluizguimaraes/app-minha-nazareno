import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/conteudo_institucional.dart';
import '../../core/constants/spacing.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';

/// Sobre o App (RF-093) — conteúdo institucional estático. Espelha
/// app/src/screens/SobreAppScreen.tsx.
class SobreAppScreen extends StatelessWidget {
  const SobreAppScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.lg),
          children: [
            Row(
              children: [
                AppBackButton(onPressed: () => context.pop()),
                const SizedBox(width: AppSpacing.lg),
                const Expanded(
                  child: Text(
                    'Sobre o App',
                    style: TextStyle(fontSize: AppFontSize.xxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: AppSpacing.xl),
              child: Column(
                children: [
                  const BrandBadge(size: 72, variant: BrandBadgeVariant.logo),
                  const SizedBox(height: AppSpacing.md),
                  const Text(
                    'Minha Nazareno',
                    style: TextStyle(fontSize: AppFontSize.xxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                  Text(sobreApp.versao, style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
                ],
              ),
            ),
            Text(
              sobreApp.descricao,
              style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary, height: 24 / 16),
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
              child: Text(
                'O que você encontra aqui',
                style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
              decoration: BoxDecoration(
                color: AppColors.surfaceCard,
                borderRadius: BorderRadius.circular(AppRadius.xl),
                boxShadow: [
                  BoxShadow(color: Colors.black.withValues(alpha: 0.06), blurRadius: 10, offset: const Offset(0, 4)),
                ],
              ),
              child: Column(
                children: [
                  for (var i = 0; i < sobreApp.destaques.length; i++)
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
                      decoration: BoxDecoration(
                        border: i < sobreApp.destaques.length - 1
                            ? const Border(bottom: BorderSide(color: AppColors.divider))
                            : null,
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.check_circle, size: 20, color: AppColors.accentOlive),
                          const SizedBox(width: AppSpacing.md),
                          Expanded(
                            child: Text(
                              sobreApp.destaques[i],
                              style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textPrimary),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            const Padding(
              padding: EdgeInsets.only(top: AppSpacing.xxl),
              child: Text(
                'Feito com ♥ para a comunidade da igreja.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
