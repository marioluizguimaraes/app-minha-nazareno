import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/usuario_service.dart';
import '../../utils/data.dart';
import '../../utils/mascaras.dart';
import '../../widgets/avatar.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/button.dart';
import '../../widgets/card.dart';
import '../../widgets/input.dart';

/// Editar Perfil (RF-090): nome, e-mail, telefone e data de nascimento.
/// Espelha app/src/screens/EditarPerfilScreen.tsx.
class EditarPerfilScreen extends ConsumerStatefulWidget {
  const EditarPerfilScreen({super.key});

  @override
  ConsumerState<EditarPerfilScreen> createState() => _EditarPerfilScreenState();
}

class _EditarPerfilScreenState extends ConsumerState<EditarPerfilScreen> {
  Usuario? _usuario;
  String _nome = '';
  String _email = '';
  String _telefone = '';

  /// Mantido em "DD/MM/AAAA" enquanto digitado; convertido para ISO só ao salvar.
  String _dataNascimento = '';
  bool _salvando = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final atual = await ref.read(usuarioServiceProvider).getUsuario();
    if (!mounted) return;
    setState(() {
      _usuario = atual;
      _nome = atual.nome;
      _email = atual.email;
      _telefone = atual.telefone;
      _dataNascimento = dataCurtaBR(atual.dataNascimento);
    });
  }

  Future<void> _mostrarAviso(String titulo, String mensagem) {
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

  Future<void> _alterarFoto() {
    return _mostrarAviso('Alterar foto', 'Esta funcionalidade será construída em uma fase futura.');
  }

  bool get _podeSalvar =>
      _nome.trim().isNotEmpty &&
      _email.contains('@') &&
      _telefone.isNotEmpty &&
      isoDeDataCurtaBR(_dataNascimento) != null;

  Future<void> _salvar() async {
    final isoNascimento = isoDeDataCurtaBR(_dataNascimento);
    if (isoNascimento == null) {
      await _mostrarAviso('Data inválida', 'Confira o dia, mês e ano da sua data de nascimento.');
      return;
    }

    setState(() => _salvando = true);
    try {
      await ref.read(usuarioServiceProvider).atualizarUsuario(
            DadosEditaveisUsuario(nome: _nome, email: _email, telefone: _telefone, dataNascimento: isoNascimento),
          );
      if (mounted) context.pop();
    } catch (error) {
      if (mounted) await _mostrarAviso('Não foi possível salvar', '$error');
    } finally {
      if (mounted) setState(() => _salvando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final usuario = _usuario;
    if (usuario == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.lg),
        children: [
          const SizedBox(height: AppSpacing.lg),
          const Align(alignment: Alignment.centerLeft, child: BrandBadge()),
          const SizedBox(height: AppSpacing.lg),
          Row(
            children: [
              AppBackButton(onPressed: () => context.pop()),
              const SizedBox(width: AppSpacing.lg),
              const Expanded(
                child: Text(
                  'Editar Perfil',
                  style: TextStyle(fontSize: AppFontSize.xxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.xl),
          Center(
            child: Stack(
              children: [
                Avatar(nome: usuario.nome, fotoUrl: usuario.fotoUrl, size: 110),
                Positioned(
                  right: -4,
                  bottom: 0,
                  child: Material(
                    color: AppColors.surfaceCard,
                    shape: const CircleBorder(),
                    elevation: 3,
                    child: InkWell(
                      customBorder: const CircleBorder(),
                      onTap: _alterarFoto,
                      child: const SizedBox(
                        width: 36,
                        height: 36,
                        child: Icon(Icons.camera_alt_outlined, size: 18, color: AppColors.accentOlive),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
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
                label: 'Data de nascimento',
                icon: Icons.calendar_today_outlined,
                placeholder: 'DD/MM/AAAA',
                value: _dataNascimento,
                onChanged: (v) => setState(() => _dataNascimento = v),
                keyboardType: TextInputType.phone,
                inputFormatters: [DataBRInputFormatter()],
              ),
            ],
          ),
        ],
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          color: AppColors.bgPrimary,
          border: Border(top: BorderSide(color: AppColors.divider)),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.lg),
            child: AppButton(
              label: 'Salvar Alterações',
              disabled: !_podeSalvar,
              loading: _salvando,
              onPressed: _salvar,
            ),
          ),
        ),
      ),
    );
  }
}
