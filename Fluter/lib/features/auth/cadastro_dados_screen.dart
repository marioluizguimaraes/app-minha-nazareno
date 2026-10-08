import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/cadastro.dart';
import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/usuario_service.dart';
import '../../utils/mascaras.dart';
import '../../widgets/auth_background.dart';
import '../../widgets/back_button.dart';
import '../../widgets/button.dart';
import '../../widgets/card.dart';
import '../../widgets/input.dart';
import '../../widgets/step_indicator.dart';

/// Cadastro — Etapa 1 "Dados" (RF-010).
/// Acesso: link "Cadastre-se" no Login · Navega para: Verificação de Telefone.
/// Espelha app/src/screens/CadastroDadosScreen.tsx.
class CadastroDadosScreen extends ConsumerStatefulWidget {
  const CadastroDadosScreen({super.key});

  @override
  ConsumerState<CadastroDadosScreen> createState() => _CadastroDadosScreenState();
}

class _CadastroDadosScreenState extends ConsumerState<CadastroDadosScreen> {
  String _nome = '';
  String _email = '';
  String _telefone = '';
  String _senha = '';
  bool _aceiteTermos = false;
  bool _enviando = false;

  bool get _podeAvancar =>
      _aceiteTermos && _nome.isNotEmpty && _email.isNotEmpty && _telefone.isNotEmpty && _senha.isNotEmpty;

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

  Future<void> _handleCriarConta() async {
    setState(() => _enviando = true);
    try {
      final usuario = await ref.read(usuarioServiceProvider).criarUsuario(
            NovoUsuario(nome: _nome, email: _email, telefone: _telefone, senha: _senha),
          );
      if (mounted) {
        context.pushNamed(AppRoutes.verificacaoTelefone, extra: usuario.telefone);
      }
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível criar sua conta', '$error');
    } finally {
      if (mounted) setState(() => _enviando = false);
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
              'Criar sua conta',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: AppFontSize.xxl + 2,
                fontWeight: AppFontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.xs),
            const Align(
              alignment: Alignment.center,
              child: Text(
                'Faça parte da nossa comunidade',
                style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            StepIndicator(steps: passosCadastro, currentStep: 0),
            const SizedBox(height: AppSpacing.xl),
            AppCard(
              children: [
                AppInput(
                  label: 'Nome completo',
                  icon: Icons.person_outline,
                  placeholder: 'Digite seu nome',
                  value: _nome,
                  onChanged: (v) => setState(() => _nome = v),
                  textCapitalization: TextCapitalization.words,
                ),
                AppInput(
                  label: 'E-mail',
                  icon: Icons.mail_outline,
                  placeholder: 'seu@email.com',
                  value: _email,
                  onChanged: (v) => setState(() => _email = v),
                  keyboardType: TextInputType.emailAddress,
                ),
                AppInput(
                  label: 'Telefone / WhatsApp',
                  icon: Icons.call_outlined,
                  placeholder: '(84) 99999-9999',
                  value: _telefone,
                  onChanged: (v) => setState(() => _telefone = v),
                  keyboardType: TextInputType.phone,
                  inputFormatters: [TelefoneInputFormatter()],
                ),
                AppInput(
                  label: 'Senha',
                  icon: Icons.lock_outline,
                  placeholder: '••••••••••',
                  value: _senha,
                  onChanged: (v) => setState(() => _senha = v),
                  secure: true,
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            InkWell(
              onTap: () => setState(() => _aceiteTermos = !_aceiteTermos),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 22,
                    height: 22,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(AppRadius.sm),
                      border: Border.all(
                        color: _aceiteTermos ? AppColors.accentOlive : AppColors.border,
                        width: 2,
                      ),
                      color: _aceiteTermos ? AppColors.accentOlive : AppColors.transparent,
                    ),
                    child: _aceiteTermos
                        ? const Icon(Icons.check, size: 14, color: AppColors.textOnDark)
                        : null,
                  ),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: RichText(
                      text: TextSpan(
                        style: const TextStyle(
                          fontSize: AppFontSize.xs + 1,
                          color: AppColors.textPrimary,
                          height: 20 / 13,
                        ),
                        children: [
                          const TextSpan(text: 'Li e aceito os '),
                          const TextSpan(
                            text: 'Termos de Uso',
                            style: TextStyle(
                              color: AppColors.accentOlive,
                              fontWeight: AppFontWeight.semibold,
                            ),
                          ),
                          const TextSpan(text: ' e a '),
                          const TextSpan(
                            text: 'Política de Privacidade',
                            style: TextStyle(
                              color: AppColors.accentOlive,
                              fontWeight: AppFontWeight.semibold,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            AppButton(
              label: 'Criar Conta',
              icon: Icons.arrow_forward,
              disabled: !_podeAvancar,
              loading: _enviando,
              onPressed: _handleCriarConta,
            ),
            const SizedBox(height: AppSpacing.xl),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text(
                  'Já tem uma conta? ',
                  style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                ),
                TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero),
                  onPressed: () => context.goNamed(AppRoutes.login),
                  child: const Text(
                    'Entrar',
                    style: TextStyle(
                      fontSize: AppFontSize.sm,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
          ],
        ),
      ),
    );
  }
}
