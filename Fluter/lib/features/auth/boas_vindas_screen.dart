import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../widgets/auth_background.dart';
import '../../widgets/button.dart';

/// Boas-vindas pós-cadastro.
/// Tela de celebração, sem header nem indicador de progresso.
/// Acesso: conclusão do cadastro · Navega para: Início (Home).
/// Espelha app/src/screens/BoasVindasScreen.tsx.
class BoasVindasScreen extends StatelessWidget {
  const BoasVindasScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return AuthBackground(
      variant: AuthBackgroundVariant.success,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.xl),
        child: Column(
          children: [
            const SizedBox(height: AppSpacing.xxxl),
            SizedBox(
              width: double.infinity,
              height: 220,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Positioned.fill(
                    child: Image.asset('assets/images/bg/confetes.png', fit: BoxFit.contain),
                  ),
                  Container(
                    width: 150,
                    height: 150,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(
                      color: AppColors.accentOlive,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.check, size: 72, color: AppColors.textOnDark),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            const Text(
              'Bem-vindo à\nfamília Nazasul!',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: AppFontSize.xxxl,
                fontWeight: AppFontWeight.bold,
                color: AppColors.textPrimary,
                height: 42 / 32,
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            const Text(
              'Sua conta foi criada com sucesso.\n'
              'Estamos muito felizes em ter você com a gente',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: AppFontSize.md,
                color: AppColors.textSecondary,
                height: 24 / 16,
              ),
            ),
            const SizedBox(height: AppSpacing.xxl),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(AppSpacing.lg),
              decoration: BoxDecoration(
                color: AppColors.surfaceCard,
                borderRadius: BorderRadius.circular(AppRadius.xl),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.06),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Row(
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
                    child: const Icon(
                      Icons.notifications_outlined,
                      size: 22,
                      color: AppColors.accentOlive,
                    ),
                  ),
                  const SizedBox(width: AppSpacing.md),
                  const Expanded(
                    child: Text(
                      'Ative as notificações para não perder nenhum evento',
                      style: TextStyle(
                        fontSize: AppFontSize.sm,
                        color: AppColors.textSecondary,
                        height: 20 / 14,
                      ),
                    ),
                  ),
                  const SizedBox(width: AppSpacing.md),
                  TextButton(
                    style: TextButton.styleFrom(
                      backgroundColor: AppColors.iconBg,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppRadius.full),
                      ),
                      padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.lg,
                        vertical: AppSpacing.md,
                      ),
                    ),
                    onPressed: () {},
                    child: const Text(
                      'Ativar',
                      style: TextStyle(
                        fontSize: AppFontSize.sm,
                        fontWeight: AppFontWeight.semibold,
                        color: AppColors.accentOlive,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const Spacer(),
            // `go` para que o botão físico de voltar não retorne ao cadastro.
            AppButton(
              label: 'Ir para o Início',
              icon: Icons.arrow_forward,
              onPressed: () => context.go('/inicio'),
            ),
          ],
        ),
      ),
    );
  }
}
