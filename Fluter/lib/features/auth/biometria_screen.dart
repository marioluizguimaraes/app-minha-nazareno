import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/cadastro.dart';
import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/usuario_service.dart';
import '../../widgets/auth_background.dart';
import '../../widgets/back_button.dart';
import '../../widgets/button.dart';
import '../../widgets/card.dart';
import '../../widgets/step_indicator.dart';

/// Ativação de Biometria — Etapa 3 "Segurança" (RF-013b).
/// Acesso: após verificar telefone · Navega para: Boas-vindas pós-cadastro.
///
/// Conforme o plano de desenvolvimento, o registro real da biometria
/// (local_auth) fica para quando houver backend de autenticação — aqui a
/// preferência é apenas coletada. Espelha app/src/screens/BiometriaScreen.tsx.
class BiometriaScreen extends ConsumerStatefulWidget {
  const BiometriaScreen({super.key});

  @override
  ConsumerState<BiometriaScreen> createState() => _BiometriaScreenState();
}

class _BiometriaScreenState extends ConsumerState<BiometriaScreen> {
  bool _biometriaAtiva = true;
  bool _salvando = false;

  Future<void> _mostrarErro(String titulo, String mensagem) {
    return showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(titulo),
        content: Text(mensagem),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK')),
        ],
      ),
    );
  }

  /// "Pular por agora" também grava a preferência — só que como `false`.
  Future<void> _concluir(bool ativa) async {
    setState(() => _salvando = true);
    try {
      await ref.read(usuarioServiceProvider).salvarPreferenciaBiometria(ativa);
      if (mounted) context.goNamed(AppRoutes.boasVindas);
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível salvar a preferência', '$error');
    } finally {
      if (mounted) setState(() => _salvando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return AuthBackground(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: AppSpacing.sm),
            AppBackButton(onPressed: () => context.pop()),
            const SizedBox(height: AppSpacing.xl),
            const Text(
              'Proteja sua conta',
              style: TextStyle(
                fontSize: AppFontSize.xxxl,
                fontWeight: AppFontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
            const Text(
              'Ative o acesso rápido e seguro',
              style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
            ),
            const SizedBox(height: AppSpacing.xl),
            StepIndicator(steps: passosCadastro, currentStep: 2),
            const SizedBox(height: AppSpacing.xl),
            AppCard(
              children: [
                Center(
                  child: Container(
                    width: 96,
                    height: 96,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(
                      color: AppColors.iconBg,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.fingerprint, size: 44, color: AppColors.accentOlive),
                  ),
                ),
                const Text(
                  'Face ID / Touch ID',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: AppFontSize.lg,
                    fontWeight: AppFontWeight.semibold,
                    color: AppColors.textPrimary,
                  ),
                ),
                const Text(
                  'Entre no app de forma rápida e segura, sem precisar digitar sua senha a cada acesso',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: AppFontSize.sm,
                    color: AppColors.textSecondary,
                    height: 22 / 14,
                  ),
                ),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text(
                      'Ativar biometria',
                      style: TextStyle(
                        fontSize: AppFontSize.md,
                        fontWeight: AppFontWeight.semibold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(width: AppSpacing.lg),
                    Switch(
                      value: _biometriaAtiva,
                      onChanged: (v) => setState(() => _biometriaAtiva = v),
                      activeThumbColor: AppColors.white,
                      activeTrackColor: AppColors.accentOlive,
                      inactiveTrackColor: AppColors.stepInactive,
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
                  child: const Icon(Icons.lock_outline, size: 18, color: AppColors.accentOlive),
                ),
                const SizedBox(width: AppSpacing.md),
                const Expanded(
                  child: Text(
                    'Você pode alterar essa preferência depois em Configurações',
                    style: TextStyle(
                      fontSize: AppFontSize.sm,
                      color: AppColors.textSecondary,
                      height: 20 / 14,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xxl),
            AppButton(
              label: 'Concluir Cadastro',
              icon: Icons.arrow_forward,
              loading: _salvando,
              onPressed: () => _concluir(_biometriaAtiva),
            ),
            const SizedBox(height: AppSpacing.lg),
            Center(
              child: TextButton(
                onPressed: _salvando ? null : () => _concluir(false),
                child: const Text(
                  'Pular por agora',
                  style: TextStyle(
                    fontSize: AppFontSize.md,
                    color: AppColors.textSecondary,
                    decoration: TextDecoration.underline,
                  ),
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
          ],
        ),
      ),
    );
  }
}
