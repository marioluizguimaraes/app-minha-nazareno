import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart' show Share;

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/eventos_service.dart';
import '../../utils/data.dart';
import '../../widgets/button.dart';
import '../../widgets/categoria_badge.dart';
import '../../widgets/imagem_com_fallback.dart';

/// Detalhe do Evento (RF-021, RF-022). Espelha
/// app/src/screens/EventoDetalheScreen.tsx.
class EventoDetalheScreen extends ConsumerStatefulWidget {
  const EventoDetalheScreen({super.key, required this.eventoId});

  final String eventoId;

  @override
  ConsumerState<EventoDetalheScreen> createState() => _EventoDetalheScreenState();
}

class _EventoDetalheScreenState extends ConsumerState<EventoDetalheScreen> {
  EventoComPresenca? _evento;
  bool _salvando = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final encontrado = await ref.read(eventosServiceProvider).getEventoPorId(widget.eventoId);
    if (mounted) setState(() => _evento = encontrado);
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

  Future<void> _alternarPresenca() async {
    final evento = _evento;
    if (evento == null) return;
    setState(() => _salvando = true);
    try {
      final service = ref.read(eventosServiceProvider);
      final atualizado = evento.confirmado
          ? await service.cancelarPresenca(evento.id)
          : await service.confirmarPresenca(evento.id);
      if (mounted) setState(() => _evento = atualizado);
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível atualizar sua presença', '$error');
    } finally {
      if (mounted) setState(() => _salvando = false);
    }
  }

  Future<void> _compartilhar() async {
    final evento = _evento;
    if (evento == null) return;
    await Share.share('${evento.titulo}\n${dataPorExtenso(evento.dataHora)}\n${evento.local}');
  }

  @override
  Widget build(BuildContext context) {
    final evento = _evento;
    if (evento == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    final vagasEsgotadas = evento.vagasLimite != null && evento.confirmados >= evento.vagasLimite!;
    final horarioCompleto = '${dataPorExtenso(evento.dataHora).split(' • ').first} • '
        '${faixaDeHorario(evento.dataHora, evento.dataHoraFim)}';

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: RefreshIndicator(
        color: AppColors.accentOlive,
        onRefresh: _carregar,
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            SizedBox(
              height: 320,
              child: ImagemComFallback(
                uri: evento.imagemUrl,
                width: double.infinity,
                height: 320,
                iconSize: 48,
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SafeArea(
                      bottom: false,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.xl,
                          vertical: AppSpacing.lg,
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            _CapaBotao(icon: Icons.arrow_back, onPressed: () => context.pop()),
                            _CapaBotao(icon: Icons.share_outlined, onPressed: _compartilhar),
                          ],
                        ),
                      ),
                    ),
                    Container(
                      width: 74,
                      margin: const EdgeInsets.only(left: AppSpacing.xl, bottom: AppSpacing.xxl),
                      padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
                      decoration: BoxDecoration(
                        color: AppColors.accentOlive,
                        borderRadius: BorderRadius.circular(AppRadius.lg),
                      ),
                      alignment: Alignment.center,
                      child: Column(
                        children: [
                          Text(
                            diaDoMes(evento.dataHora),
                            style: const TextStyle(
                              fontSize: AppFontSize.xxl + 4,
                              fontWeight: AppFontWeight.bold,
                              color: AppColors.white,
                            ),
                          ),
                          Text(
                            mesAbreviado(evento.dataHora),
                            style: const TextStyle(
                              fontSize: AppFontSize.sm,
                              fontWeight: AppFontWeight.semibold,
                              letterSpacing: 1,
                              color: AppColors.white,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Container(
              transform: Matrix4.translationValues(0, -AppSpacing.xxl, 0),
              decoration: const BoxDecoration(
                color: AppColors.bgPrimary,
                borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.xl + AppSpacing.sm)),
              ),
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.xl),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CategoriaBadge(categoria: evento.categoria),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    evento.titulo,
                    style: const TextStyle(
                      fontSize: AppFontSize.xxxl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.calendar_today_outlined, text: horarioCompleto),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.location_on_outlined, text: evento.local),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(
                    icon: Icons.people_outline,
                    text: '${evento.confirmados} pessoas confirmadas'
                        '${evento.vagasLimite != null ? ' de ${evento.vagasLimite} vagas' : ''}',
                  ),
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text(
                    'Sobre o evento',
                    style: TextStyle(
                      fontSize: AppFontSize.xl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    evento.descricao,
                    style: const TextStyle(
                      fontSize: AppFontSize.md,
                      color: AppColors.textSecondary,
                      height: 24 / 16,
                    ),
                  ),
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text(
                    'Localização',
                    style: TextStyle(
                      fontSize: AppFontSize.xl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  // Mini-mapa: sem lib de mapas, o dado traz uma imagem estática.
                  ImagemComFallback(
                    uri: evento.mapaUrl,
                    width: double.infinity,
                    height: 180,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                    iconSize: 32,
                    child: Center(
                      child: Container(
                        width: 52,
                        height: 52,
                        decoration: const BoxDecoration(
                          color: AppColors.surfaceCard,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.location_on, size: 28, color: AppColors.accentOlive),
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    evento.endereco,
                    style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          color: AppColors.bgPrimary,
          border: Border(top: BorderSide(color: AppColors.divider)),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.xl,
              AppSpacing.lg,
              AppSpacing.xl,
              AppSpacing.lg,
            ),
            child: vagasEsgotadas && !evento.confirmado
                ? const AppButton(label: 'Vagas esgotadas', disabled: true)
                : AppButton(
                    label: evento.confirmado ? 'Cancelar Presença' : 'Confirmar Presença',
                    variant: evento.confirmado ? ButtonVariant.destrutivo : ButtonVariant.primary,
                    icon: evento.confirmado ? Icons.close : null,
                    iconPosition: IconPosition.esquerda,
                    loading: _salvando,
                    onPressed: _alternarPresenca,
                  ),
          ),
        ),
      ),
    );
  }
}

class _CapaBotao extends StatelessWidget {
  const _CapaBotao({required this.icon, required this.onPressed});

  final IconData icon;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white.withValues(alpha: 0.9),
      shape: const CircleBorder(),
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onPressed,
        child: SizedBox(
          width: 44,
          height: 44,
          child: Icon(icon, size: 20, color: AppColors.textPrimary),
        ),
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: AppColors.textSecondary),
        const SizedBox(width: AppSpacing.md),
        Expanded(
          child: Text(text, style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary)),
        ),
      ],
    );
  }
}
