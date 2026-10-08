import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/usuario_service.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/button.dart';
import '../../widgets/input.dart';

/// Login (RF-011, RF-012).
/// Ponto de entrada do app (usuário deslogado) · Navega para: Cadastro, Home.
/// Espelha app/src/screens/LoginScreen.tsx.
class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  String _email = '';
  String _senha = '';
  bool _entrando = false;

  bool get _podeEntrar => _email.isNotEmpty && _senha.isNotEmpty;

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

  Future<void> _handleEntrar() async {
    setState(() => _entrando = true);
    try {
      await ref.read(usuarioServiceProvider).autenticar(_email, _senha);
      if (mounted) context.go('/inicio');
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível entrar', '$error');
    } finally {
      if (mounted) setState(() => _entrando = false);
    }
  }

  Future<void> _handleProvedor(String provedor) async {
    setState(() => _entrando = true);
    try {
      await ref.read(usuarioServiceProvider).autenticarComProvedor(provedor);
      if (mounted) context.go('/inicio');
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível entrar', '$error');
    } finally {
      if (mounted) setState(() => _entrando = false);
    }
  }

  Future<void> _handleEsqueciSenha() async {
    try {
      await ref.read(usuarioServiceProvider).solicitarRecuperacaoSenha(_email);
      if (mounted) {
        await _mostrarErro(
          'Verifique seu e-mail',
          'Enviamos um link para você redefinir sua senha.',
        );
      }
    } catch (error) {
      if (mounted) await _mostrarErro('Recuperação de senha', '$error');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl),
          child: Column(
            children: [
              const SizedBox(height: AppSpacing.xxxl),
              Column(
                children: const [
                  BrandBadge(size: 110, variant: BrandBadgeVariant.logo),
                  SizedBox(height: AppSpacing.lg),
                  Text(
                    'IGREJA NAZASUL',
                    style: TextStyle(
                      fontSize: AppFontSize.lg,
                      fontWeight: AppFontWeight.medium,
                      letterSpacing: 4,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xxl),
              const Text(
                'Bem-vindo de volta!',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: AppFontSize.xxl + 4,
                  fontWeight: AppFontWeight.bold,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: AppSpacing.sm),
              const Text(
                'Entre para continuar sua jornada com a Nazasul',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
              ),
              const SizedBox(height: AppSpacing.xxl),
              Column(
                children: [
                  AppInput(
                    label: 'E-mail',
                    icon: Icons.mail_outline,
                    placeholder: 'seu@email.com',
                    value: _email,
                    onChanged: (v) => setState(() => _email = v),
                    keyboardType: TextInputType.emailAddress,
                    variant: InputVariant.contornado,
                  ),
                  const SizedBox(height: AppSpacing.xl),
                  AppInput(
                    label: 'Senha',
                    icon: Icons.lock_outline,
                    placeholder: '••••••••',
                    value: _senha,
                    onChanged: (v) => setState(() => _senha = v),
                    secure: true,
                    variant: InputVariant.contornado,
                  ),
                ],
              ),
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: _handleEsqueciSenha,
                  child: const Text(
                    'Esqueci minha senha',
                    style: TextStyle(
                      fontSize: AppFontSize.sm,
                      fontWeight: AppFontWeight.semibold,
                      color: AppColors.accentOlive,
                      decoration: TextDecoration.underline,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: AppSpacing.md),
              AppButton(
                label: 'Entrar',
                disabled: !_podeEntrar,
                loading: _entrando,
                onPressed: _handleEntrar,
              ),
              const SizedBox(height: AppSpacing.xl),
              Row(
                children: const [
                  Expanded(child: Divider(color: AppColors.border)),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                    child: Text(
                      'ou continue com',
                      style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                    ),
                  ),
                  Expanded(child: Divider(color: AppColors.border)),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
              Row(
                children: [
                  Expanded(
                    child: _SocialButton(
                      icon: Icons.g_mobiledata,
                      label: 'Google',
                      onPressed: () => _handleProvedor('google'),
                    ),
                  ),
                  const SizedBox(width: AppSpacing.lg),
                  Expanded(
                    child: _SocialButton(
                      icon: Icons.apple,
                      label: 'Apple',
                      onPressed: () => _handleProvedor('apple'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xxl),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text(
                    'Não tem uma conta? ',
                    style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
                  ),
                  TextButton(
                    style: TextButton.styleFrom(padding: EdgeInsets.zero),
                    onPressed: () => context.goNamed(AppRoutes.cadastroDados),
                    child: const Text(
                      'Cadastre-se',
                      style: TextStyle(
                        fontSize: AppFontSize.md,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.accentOlive,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
            ],
          ),
        ),
      ),
    );
  }
}

class _SocialButton extends StatelessWidget {
  const _SocialButton({required this.icon, required this.label, required this.onPressed});

  final IconData icon;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surfaceCard,
      borderRadius: BorderRadius.circular(AppRadius.lg),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.lg),
        onTap: onPressed,
        child: Container(
          height: 56,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(AppRadius.lg),
            border: Border.all(color: AppColors.border),
          ),
          alignment: Alignment.center,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 22, color: AppColors.textPrimary),
              const SizedBox(width: AppSpacing.md),
              Text(
                label,
                style: const TextStyle(
                  fontSize: AppFontSize.md,
                  fontWeight: AppFontWeight.semibold,
                  color: AppColors.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
