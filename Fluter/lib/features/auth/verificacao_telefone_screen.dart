import 'dart:async';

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
import '../../widgets/otp_input.dart';
import '../../widgets/step_indicator.dart';

const _tamanhoCodigo = 6;

String _formatarContagem(int segundos) {
  final min = (segundos ~/ 60).toString().padLeft(2, '0');
  final seg = (segundos % 60).toString().padLeft(2, '0');
  return '$min:$seg';
}

/// Verificação de Telefone — Etapa 2 "Contato" (RF-013a).
/// Acesso: após submeter Cadastro · Navega para: Ativação de Biometria.
/// Espelha app/src/screens/VerificacaoTelefoneScreen.tsx.
class VerificacaoTelefoneScreen extends ConsumerStatefulWidget {
  const VerificacaoTelefoneScreen({super.key, required this.telefone});

  final String telefone;

  @override
  ConsumerState<VerificacaoTelefoneScreen> createState() => _VerificacaoTelefoneScreenState();
}

class _VerificacaoTelefoneScreenState extends ConsumerState<VerificacaoTelefoneScreen> {
  String _codigo = '';
  int _segundosRestantes = 0;
  bool _verificando = false;
  Timer? _timer;

  bool get _podeReenviar => _segundosRestantes == 0;
  bool get _codigoCompleto => _codigo.replaceAll(RegExp(r'\D'), '').length == _tamanhoCodigo;

  @override
  void initState() {
    super.initState();
    _enviarCodigo();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _iniciarContagem(int segundos) {
    _timer?.cancel();
    setState(() => _segundosRestantes = segundos);
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) return;
      if (_segundosRestantes <= 1) {
        timer.cancel();
        setState(() => _segundosRestantes = 0);
      } else {
        setState(() => _segundosRestantes -= 1);
      }
    });
  }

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

  Future<void> _enviarCodigo() async {
    try {
      final expiraEmSegundos =
          await ref.read(usuarioServiceProvider).enviarCodigoVerificacao(widget.telefone);
      if (mounted) _iniciarContagem(expiraEmSegundos);
    } catch (_) {
      if (mounted) await _mostrarErro('Não foi possível enviar o código', 'Tente reenviar.');
    }
  }

  Future<void> _handleReenviar() async {
    try {
      final expiraEmSegundos =
          await ref.read(usuarioServiceProvider).enviarCodigoVerificacao(widget.telefone);
      if (mounted) _iniciarContagem(expiraEmSegundos);
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível reenviar', '$error');
    }
  }

  Future<void> _handleVerificar() async {
    setState(() => _verificando = true);
    try {
      await ref.read(usuarioServiceProvider).verificarCodigo(widget.telefone, _codigo);
      if (mounted) context.goNamed(AppRoutes.biometria);
    } catch (error) {
      if (mounted) await _mostrarErro('Código não confere', '$error');
    } finally {
      if (mounted) setState(() => _verificando = false);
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
              'Verifique seu número',
              style: TextStyle(
                fontSize: AppFontSize.xxxl,
                fontWeight: AppFontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              'Enviamos um código de $_tamanhoCodigo dígitos para\n${widget.telefone}',
              style: const TextStyle(
                fontSize: AppFontSize.md,
                color: AppColors.textSecondary,
                height: 24 / 16,
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            StepIndicator(steps: passosCadastro, currentStep: 1),
            const SizedBox(height: AppSpacing.xl),
            AppCard(
              children: [
                Center(
                  child: Container(
                    width: 72,
                    height: 72,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(
                      color: AppColors.iconBg,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.sms_outlined, size: 30, color: AppColors.accentOlive),
                  ),
                ),
                OtpInput(
                  length: _tamanhoCodigo,
                  value: _codigo,
                  onChanged: (v) => setState(() => _codigo = v),
                ),
                Center(
                  child: _podeReenviar
                      ? TextButton(
                          onPressed: _handleReenviar,
                          child: const Text(
                            'Reenviar código',
                            style: TextStyle(
                              fontSize: AppFontSize.sm,
                              fontWeight: AppFontWeight.semibold,
                              color: AppColors.accentOlive,
                            ),
                          ),
                        )
                      : RichText(
                          text: TextSpan(
                            style: const TextStyle(
                              fontSize: AppFontSize.sm,
                              color: AppColors.textSecondary,
                            ),
                            children: [
                              const TextSpan(text: 'Reenviar código em '),
                              TextSpan(
                                text: _formatarContagem(_segundosRestantes),
                                style: const TextStyle(
                                  fontWeight: AppFontWeight.semibold,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                            ],
                          ),
                        ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text(
                  'Número errado? ',
                  style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                ),
                TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero),
                  onPressed: () => context.pop(),
                  child: const Text(
                    'Alterar número',
                    style: TextStyle(
                      fontSize: AppFontSize.sm,
                      fontWeight: AppFontWeight.semibold,
                      color: AppColors.accentOlive,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.xxl),
            AppButton(
              label: 'Verificar',
              icon: Icons.arrow_forward,
              disabled: !_codigoCompleto,
              loading: _verificando,
              onPressed: _handleVerificar,
            ),
            const SizedBox(height: AppSpacing.xl),
          ],
        ),
      ),
    );
  }
}
