import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/notificacoes_service.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/button.dart';
import '../../widgets/toggle_item.dart';

const _categorias = [
  (
    chave: CategoriaNotificacao.eventos,
    label: 'Eventos',
    descricao: 'Lembretes de eventos confirmados',
    icon: Icons.calendar_today_outlined,
  ),
  (
    chave: CategoriaNotificacao.avisos,
    label: 'Avisos',
    descricao: 'Novos avisos e campanhas da igreja',
    icon: Icons.campaign_outlined,
  ),
  (
    chave: CategoriaNotificacao.dizimos,
    label: 'Dízimos e Ofertas',
    descricao: 'Confirmações de pagamento e recibos',
    icon: Icons.favorite_outline,
  ),
  (
    chave: CategoriaNotificacao.grupos,
    label: 'Pequenos Grupos',
    descricao: 'Atualizações do seu grupo',
    icon: Icons.people_outline,
  ),
  (
    chave: CategoriaNotificacao.estudos,
    label: 'Estudos e Pregações',
    descricao: 'Novos devocionais e pregações publicadas',
    icon: Icons.menu_book_outlined,
  ),
  (
    chave: CategoriaNotificacao.aoVivo,
    label: 'Transmissões ao Vivo',
    descricao: 'Avisos quando um culto começar',
    icon: Icons.play_arrow_outlined,
  ),
];

/// Preferências de Notificação (RF-073). Espelha
/// app/src/screens/PreferenciasNotificacaoScreen.tsx.
class PreferenciasNotificacaoScreen extends ConsumerStatefulWidget {
  const PreferenciasNotificacaoScreen({super.key});

  @override
  ConsumerState<PreferenciasNotificacaoScreen> createState() => _PreferenciasNotificacaoScreenState();
}

class _PreferenciasNotificacaoScreenState extends ConsumerState<PreferenciasNotificacaoScreen> {
  PreferenciasNotificacao? _preferencias;
  bool _salvando = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final atuais = await ref.read(notificacoesServiceProvider).getPreferencias();
    if (mounted) setState(() => _preferencias = atuais);
  }

  void _alternarCategoria(CategoriaNotificacao chave, bool valor) {
    final atual = _preferencias;
    if (atual == null) return;
    setState(() {
      _preferencias = atual.copyWith(categorias: {...atual.categorias, chave: valor});
    });
  }

  Future<void> _salvar() async {
    final preferencias = _preferencias;
    if (preferencias == null) return;
    setState(() => _salvando = true);
    try {
      await ref.read(notificacoesServiceProvider).salvarPreferencias(preferencias);
      if (mounted) context.pop();
    } finally {
      if (mounted) setState(() => _salvando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final preferencias = _preferencias;
    if (preferencias == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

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
                    'Preferências de Notificação',
                    style: TextStyle(
                      fontSize: AppFontSize.xxl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ),
              ],
            ),
            Container(
              margin: const EdgeInsets.only(top: AppSpacing.xl),
              padding: const EdgeInsets.all(AppSpacing.lg),
              decoration: BoxDecoration(color: AppColors.iconBg, borderRadius: BorderRadius.circular(AppRadius.xl)),
              child: Row(
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(color: AppColors.surfaceCard, shape: BoxShape.circle),
                    child: const Icon(Icons.notifications_outlined, size: 22, color: AppColors.accentOlive),
                  ),
                  const SizedBox(width: AppSpacing.lg),
                  const Expanded(
                    child: Text(
                      'Escolha quais tipos de notificação você quer receber. Você pode alterar isso '
                      'quando quiser.',
                      style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary, height: 20 / 14),
                    ),
                  ),
                ],
              ),
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
              child: Text(
                'Categorias',
                style: TextStyle(
                  fontSize: AppFontSize.xl,
                  fontWeight: AppFontWeight.bold,
                  color: AppColors.textPrimary,
                ),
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
                  for (var i = 0; i < _categorias.length; i++)
                    ToggleItem(
                      label: _categorias[i].label,
                      descricao: _categorias[i].descricao,
                      icon: _categorias[i].icon,
                      value: preferencias.categorias[_categorias[i].chave]!,
                      onChanged: (v) => _alternarCategoria(_categorias[i].chave, v),
                      ultimo: i == _categorias.length - 1,
                    ),
                ],
              ),
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
              child: Text(
                'Canais',
                style: TextStyle(
                  fontSize: AppFontSize.xl,
                  fontWeight: AppFontWeight.bold,
                  color: AppColors.textPrimary,
                ),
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
                  ToggleItem(
                    label: 'Notificações Push',
                    descricao: 'Receber no seu dispositivo',
                    icon: Icons.phone_iphone_outlined,
                    value: preferencias.push,
                    onChanged: (v) => setState(() => _preferencias = preferencias.copyWith(push: v)),
                  ),
                  ToggleItem(
                    label: 'E-mail',
                    descricao: 'Receber um resumo semanal por e-mail',
                    icon: Icons.mail_outline,
                    value: preferencias.email,
                    onChanged: (v) => setState(() => _preferencias = preferencias.copyWith(email: v)),
                    ultimo: true,
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            AppButton(label: 'Salvar Preferências', loading: _salvando, onPressed: _salvar),
          ],
        ),
      ),
    );
  }
}
