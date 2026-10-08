import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/notificacoes_service.dart';
import '../../utils/data.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/notificacao_item.dart';

/// Central de Notificações (RF-072). Espelha
/// app/src/screens/NotificacoesScreen.tsx.
class NotificacoesScreen extends ConsumerStatefulWidget {
  const NotificacoesScreen({super.key});

  @override
  ConsumerState<NotificacoesScreen> createState() => _NotificacoesScreenState();
}

class _NotificacoesScreenState extends ConsumerState<NotificacoesScreen> {
  List<Notificacao> _notificacoes = [];
  bool _carregando = true;
  bool _marcandoTodas = false;
  final _agora = DateTime.now();

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final lista = await ref.read(notificacoesServiceProvider).getNotificacoes();
    if (!mounted) return;
    setState(() {
      _notificacoes = lista;
      _carregando = false;
    });
  }

  /// Agrupa por período, preservando a ordem (a lista já vem decrescente por data).
  List<MapEntry<String, List<Notificacao>>> get _grupos {
    final mapa = <String, List<Notificacao>>{};
    for (final n in _notificacoes) {
      final chave = rotuloPeriodoRelativo(n.dataHora, _agora);
      (mapa[chave] ??= []).add(n);
    }
    return mapa.entries.toList();
  }

  /// Ao tocar numa notificação: marca como lida (se ainda não estava) e, se
  /// ela referenciar um conteúdo do app, navega direto para o card
  /// detalhado correspondente — evento, aviso, grupo, estudo ou histórico.
  Future<void> _abrir(Notificacao notificacao) async {
    if (!notificacao.lida) {
      await ref.read(notificacoesServiceProvider).marcarComoLida(notificacao.id);
      await _carregar();
    }
    if (!mounted) return;

    final id = notificacao.conteudoId;
    switch (notificacao.tipoConteudo) {
      case TipoConteudoNotificacao.evento:
        if (id != null) context.pushNamed(AppRoutes.eventoDetalhe, pathParameters: {'eventoId': id});
      case TipoConteudoNotificacao.aviso:
        if (id != null) context.pushNamed(AppRoutes.avisoDetalhe, pathParameters: {'avisoId': id});
      case TipoConteudoNotificacao.grupo:
        if (id != null) context.pushNamed(AppRoutes.grupoDetalhe, pathParameters: {'grupoId': id});
      case TipoConteudoNotificacao.devocional:
        if (id != null) context.go('/conteudos/devocionais/$id');
      case TipoConteudoNotificacao.serie:
        if (id != null) context.go('/conteudos/series/$id');
      case TipoConteudoNotificacao.pregacao:
        if (id != null) context.go('/conteudos/pregacoes/$id');
      case TipoConteudoNotificacao.contribuicao:
        // Não há um card individual por contribuição — o mais próximo do
        // "conteúdo" é o Histórico, onde ela aparece listada.
        context.go('/dizimos/historico');
      case null:
        break;
    }
  }

  Future<void> _marcarTodas() async {
    setState(() => _marcandoTodas = true);
    try {
      await ref.read(notificacoesServiceProvider).marcarTodasComoLidas();
      await _carregar();
    } finally {
      if (mounted) setState(() => _marcandoTodas = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final totalNaoLidas = _notificacoes.where((n) => !n.lida).length;

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.accentOlive,
          onRefresh: _carregar,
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
                      'Notificações',
                      style: TextStyle(
                        fontSize: AppFontSize.xxl,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  Material(
                    color: AppColors.iconBg,
                    borderRadius: BorderRadius.circular(AppRadius.lg),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(AppRadius.lg),
                      onTap: () => context.goNamed(AppRoutes.preferencias),
                      child: const SizedBox(
                        width: 44,
                        height: 44,
                        child: Icon(Icons.settings_outlined, size: 22, color: AppColors.accentOlive),
                      ),
                    ),
                  ),
                ],
              ),
              if (totalNaoLidas > 0)
                Align(
                  alignment: Alignment.centerRight,
                  child: TextButton(
                    onPressed: _marcandoTodas ? null : _marcarTodas,
                    child: Text(
                      _marcandoTodas ? 'Marcando...' : 'Marcar todas como lidas',
                      style: const TextStyle(
                        fontSize: AppFontSize.sm,
                        fontWeight: AppFontWeight.semibold,
                        color: AppColors.accentOlive,
                      ),
                    ),
                  ),
                ),
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (_grupos.isEmpty)
                Container(
                  margin: const EdgeInsets.only(top: AppSpacing.xl),
                  padding: const EdgeInsets.all(AppSpacing.xxl),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceCard,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                  ),
                  child: Column(
                    children: const [
                      Icon(Icons.notifications_off_outlined, size: 32, color: AppColors.textSecondary),
                      SizedBox(height: AppSpacing.lg),
                      Text(
                        'Você ainda não recebeu nenhuma notificação.',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                )
              else ...[
                for (final grupo in _grupos) ...[
                  Padding(
                    padding: const EdgeInsets.only(top: AppSpacing.xxl, bottom: AppSpacing.md),
                    child: Text(
                      grupo.key.toUpperCase(),
                      style: const TextStyle(
                        fontSize: AppFontSize.sm,
                        fontWeight: AppFontWeight.bold,
                        letterSpacing: 1,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ),
                  for (var i = 0; i < grupo.value.length; i++) ...[
                    if (i > 0) const SizedBox(height: AppSpacing.md),
                    NotificacaoItem(
                      notificacao: grupo.value[i],
                      mostrarDia: grupo.key != 'Hoje',
                      onPressed: () => _abrir(grupo.value[i]),
                    ),
                  ],
                ],
                Row(
                  children: const [
                    Expanded(child: Divider(color: AppColors.border)),
                    Padding(
                      padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                      child: Text(
                        'Você viu todas as notificações',
                        style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ),
                    Expanded(child: Divider(color: AppColors.border)),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
