import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/eventos_service.dart';
import '../../services/usuario_service.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/evento_lista_card.dart';
import '../../widgets/segmented_control.dart';

enum _Aba { proximos, realizados }

/// Meus Eventos Confirmados (RF-024). Espelha
/// app/src/screens/MeusEventosScreen.tsx.
class MeusEventosScreen extends ConsumerStatefulWidget {
  const MeusEventosScreen({super.key});

  @override
  ConsumerState<MeusEventosScreen> createState() => _MeusEventosScreenState();
}

class _MeusEventosScreenState extends ConsumerState<MeusEventosScreen> {
  _Aba _aba = _Aba.proximos;
  List<EventoComPresenca> _proximos = [];
  List<EventoComPresenca> _realizados = [];
  bool _carregando = true;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final usuario = await ref.read(usuarioServiceProvider).getUsuario();
    final resultado = await ref.read(eventosServiceProvider).getMeusEventos(usuario.id, DateTime.now());
    if (!mounted) return;
    setState(() {
      _proximos = resultado.proximos;
      _realizados = resultado.realizados;
      _carregando = false;
    });
  }

  Future<void> _confirmarCancelamento(EventoComPresenca evento) async {
    final confirmou = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Cancelar presença'),
        content: Text('Deseja cancelar sua presença em "${evento.titulo}"?'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Manter')),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Cancelar presença', style: TextStyle(color: AppColors.accentNotification)),
          ),
        ],
      ),
    );
    if (confirmou != true) return;

    try {
      await ref.read(eventosServiceProvider).cancelarPresenca(evento.id);
      await _carregar();
    } catch (error) {
      if (mounted) {
        await showDialog(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text('Não foi possível cancelar'),
            content: Text('$error'),
            actions: [
              TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK')),
            ],
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final lista = _aba == _Aba.proximos ? _proximos : _realizados;
    final total = _proximos.length + _realizados.length;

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
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  AppBackButton(onPressed: () => context.pop()),
                  const SizedBox(width: AppSpacing.lg),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Meus Eventos',
                          style: TextStyle(
                            fontSize: AppFontSize.xxxl,
                            fontWeight: AppFontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          '$total ${total == 1 ? 'evento confirmado' : 'eventos confirmados'}',
                          style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
              SegmentedControl<_Aba>(
                opcoes: const [
                  SegmentedOption(chave: _Aba.proximos, label: 'Próximos'),
                  SegmentedOption(chave: _Aba.realizados, label: 'Já realizados'),
                ],
                valor: _aba,
                onChanged: (v) => setState(() => _aba = v),
              ),
              const SizedBox(height: AppSpacing.xl),
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (lista.isEmpty)
                Container(
                  padding: const EdgeInsets.all(AppSpacing.xxl),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceCard,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                  ),
                  child: Column(
                    children: [
                      const Icon(Icons.event_busy_outlined, size: 32, color: AppColors.textSecondary),
                      const SizedBox(height: AppSpacing.lg),
                      Text(
                        _aba == _Aba.proximos
                            ? 'Você ainda não confirmou presença em nenhum evento futuro.'
                            : 'Nenhum evento já realizado por aqui.',
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                )
              else
                Column(
                  children: [
                    for (final evento in lista) ...[
                      EventoListaCard(
                        evento: evento,
                        variant: EventoListaCardVariant.confirmado,
                        onPressed: () => context.pushNamed(
                          AppRoutes.eventoDetalhe,
                          pathParameters: {'eventoId': evento.id},
                        ),
                        // Só faz sentido cancelar presença em evento que ainda vai acontecer.
                        rodape: _aba == _Aba.proximos
                            ? Align(
                                alignment: Alignment.centerRight,
                                child: TextButton.icon(
                                  onPressed: () => _confirmarCancelamento(evento),
                                  icon: const Icon(Icons.close, size: 18, color: AppColors.textSecondary),
                                  label: const Text(
                                    'Cancelar presença',
                                    style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
                                  ),
                                ),
                              )
                            : null,
                      ),
                      const SizedBox(height: AppSpacing.lg),
                    ],
                    Row(
                      children: const [
                        Expanded(child: Divider(color: AppColors.border)),
                        Padding(
                          padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                          child: Text(
                            'Fim da lista',
                            style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                          ),
                        ),
                        Expanded(child: Divider(color: AppColors.border)),
                      ],
                    ),
                  ],
                ),
              // Card de CTA para a Agenda, como no protótipo (RF-024)
              Container(
                margin: const EdgeInsets.only(top: AppSpacing.xxl),
                padding: const EdgeInsets.all(AppSpacing.xl),
                decoration: BoxDecoration(
                  color: AppColors.accentDark,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 64,
                      height: 64,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: AppColors.accentGold, width: 1.5),
                      ),
                      child: const Icon(Icons.calendar_today_outlined, size: 28, color: AppColors.accentGold),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    const Text(
                      'Quer confirmar presença em mais eventos?',
                      style: TextStyle(
                        fontSize: AppFontSize.xl,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.white,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Opacity(
                      opacity: 0.85,
                      child: const Text(
                        'Veja a agenda completa da igreja e não perca nada',
                        style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.white, height: 20 / 14),
                      ),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Material(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(AppRadius.full),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(AppRadius.full),
                        onTap: () => context.goNamed(AppRoutes.agendaLista),
                        child: const Padding(
                          padding: EdgeInsets.symmetric(horizontal: AppSpacing.xxl, vertical: AppSpacing.md),
                          child: Text(
                            'Ver Agenda',
                            style: TextStyle(
                              fontSize: AppFontSize.md,
                              fontWeight: AppFontWeight.bold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
