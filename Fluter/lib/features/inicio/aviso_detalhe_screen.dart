import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart' show Share;
import 'package:url_launcher/url_launcher.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/avisos_service.dart';
import '../../utils/data.dart';
import '../../widgets/aviso_categoria_badge.dart';
import '../../widgets/button.dart';
import '../../widgets/imagem_com_fallback.dart';

/// Detalhe do Aviso (RF-071). Espelha app/src/screens/AvisoDetalheScreen.tsx.
class AvisoDetalheScreen extends ConsumerStatefulWidget {
  const AvisoDetalheScreen({super.key, required this.avisoId});

  final String avisoId;

  @override
  ConsumerState<AvisoDetalheScreen> createState() => _AvisoDetalheScreenState();
}

class _AvisoDetalheScreenState extends ConsumerState<AvisoDetalheScreen> {
  Aviso? _aviso;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final encontrado = await ref.read(avisosServiceProvider).getAvisoPorId(widget.avisoId);
    if (mounted) setState(() => _aviso = encontrado);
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

  Future<void> _compartilhar() async {
    final aviso = _aviso;
    if (aviso == null) return;
    await Share.share('${aviso.titulo}\n${aviso.resumo}');
  }

  Future<void> _ligar() async {
    final contato = _aviso?.contato;
    if (contato == null) return;
    final numero = contato.telefone.replaceAll(RegExp(r'\D'), '');
    final uri = Uri(scheme: 'tel', path: numero);
    final sucesso = await launchUrl(uri);
    if (!sucesso && mounted) {
      await _mostrarAviso('Não foi possível ligar', 'Tente discar ${contato.telefone} manualmente.');
    }
  }

  /// Sem fluxo de inscrição definido ainda (fora do escopo desta fase);
  /// confirma a ação e orienta a pessoa a procurar a secretaria.
  Future<void> _acionarCta() async {
    await _mostrarAviso('Inscrição recebida', 'Em breve a secretaria da igreja entrará em contato com você.');
  }

  @override
  Widget build(BuildContext context) {
    final aviso = _aviso;
    if (aviso == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: RefreshIndicator(
        color: AppColors.accentOlive,
        onRefresh: _carregar,
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            SizedBox(
              height: 280,
              child: ImagemComFallback(
                uri: aviso.imagemUrl,
                width: double.infinity,
                height: 280,
                iconSize: 48,
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SafeArea(
                      bottom: false,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.lg),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            _CapaBotao(icon: Icons.arrow_back, onPressed: () => context.pop()),
                            _CapaBotao(icon: Icons.share_outlined, onPressed: _compartilhar),
                          ],
                        ),
                      ),
                    ),
                    if (aviso.urgente)
                      Container(
                        margin: const EdgeInsets.all(AppSpacing.xl),
                        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
                        decoration: BoxDecoration(
                          color: AppColors.accentNotification,
                          borderRadius: BorderRadius.circular(AppRadius.lg),
                        ),
                        child: const Text(
                          'URGENTE',
                          style: TextStyle(
                            fontSize: AppFontSize.xs,
                            fontWeight: AppFontWeight.semibold,
                            letterSpacing: 0.5,
                            color: AppColors.white,
                          ),
                        ),
                      )
                    else
                      const SizedBox(height: 1),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.xl),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  AvisoCategoriaBadge(categoria: aviso.categoria),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    aviso.titulo,
                    style: const TextStyle(
                      fontSize: AppFontSize.xxxl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  if (aviso.prazoLimite != null) ...[
                    const SizedBox(height: AppSpacing.md),
                    Row(
                      children: [
                        const Icon(Icons.calendar_today_outlined, size: 18, color: AppColors.textSecondary),
                        const SizedBox(width: AppSpacing.sm),
                        Text(
                          'Inscrições até ${diaMesAnoPorExtenso(aviso.prazoLimite!)}',
                          style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ],
                  const Divider(height: AppSpacing.xxl, color: AppColors.divider),
                  for (final paragrafo in aviso.conteudo.split('\n\n'))
                    Padding(
                      padding: const EdgeInsets.only(bottom: AppSpacing.md),
                      child: Text(
                        paragrafo,
                        style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary, height: 26 / 16),
                      ),
                    ),
                  if (aviso.contato != null) ...[
                    const SizedBox(height: AppSpacing.md),
                    Container(
                      padding: const EdgeInsets.all(AppSpacing.lg),
                      decoration: BoxDecoration(
                        color: AppColors.iconBg,
                        borderRadius: BorderRadius.circular(AppRadius.xl),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 44,
                            height: 44,
                            alignment: Alignment.center,
                            decoration: const BoxDecoration(color: AppColors.surfaceCard, shape: BoxShape.circle),
                            child: const Icon(Icons.call_outlined, size: 22, color: AppColors.accentOlive),
                          ),
                          const SizedBox(width: AppSpacing.md),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  aviso.contato!.label,
                                  style: const TextStyle(
                                    fontSize: AppFontSize.md,
                                    fontWeight: AppFontWeight.bold,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                                Text(
                                  '${aviso.contato!.telefone} • ${aviso.contato!.horarioAtendimento}',
                                  style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                                ),
                              ],
                            ),
                          ),
                          Material(
                            color: AppColors.accentOlive,
                            borderRadius: BorderRadius.circular(AppRadius.full),
                            child: InkWell(
                              borderRadius: BorderRadius.circular(AppRadius.full),
                              onTap: _ligar,
                              child: const Padding(
                                padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.md),
                                child: Text(
                                  'Ligar',
                                  style: TextStyle(
                                    fontSize: AppFontSize.sm,
                                    fontWeight: AppFontWeight.bold,
                                    color: AppColors.white,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                  if (aviso.localEvento != null || aviso.dataHoraEvento != null) ...[
                    const SizedBox(height: AppSpacing.md),
                    const Text(
                      'Local e horário',
                      style: TextStyle(
                        fontSize: AppFontSize.xl,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceCard,
                        borderRadius: BorderRadius.circular(AppRadius.xl),
                      ),
                      child: Column(
                        children: [
                          if (aviso.localEvento != null)
                            _InfoRow(
                              icon: Icons.location_on_outlined,
                              text: aviso.localEvento!,
                              comDivisoria: aviso.dataHoraEvento != null,
                            ),
                          if (aviso.dataHoraEvento != null)
                            _InfoRow(icon: Icons.schedule, text: dataPorExtenso(aviso.dataHoraEvento!)),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: aviso.cta == null
          ? null
          : DecoratedBox(
              decoration: const BoxDecoration(
                color: AppColors.bgPrimary,
                border: Border(top: BorderSide(color: AppColors.divider)),
              ),
              child: SafeArea(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.lg),
                  child: AppButton(label: aviso.cta!.label, onPressed: _acionarCta),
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
        child: SizedBox(width: 44, height: 44, child: Icon(icon, size: 20, color: AppColors.textPrimary)),
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.icon, required this.text, this.comDivisoria = false});

  final IconData icon;
  final String text;
  final bool comDivisoria;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
      decoration: BoxDecoration(
        border: comDivisoria ? const Border(bottom: BorderSide(color: AppColors.divider)) : null,
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            alignment: Alignment.center,
            decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
            child: Icon(icon, size: 18, color: AppColors.accentOlive),
          ),
          const SizedBox(width: AppSpacing.lg),
          Expanded(
            child: Text(text, style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textPrimary)),
          ),
        ],
      ),
    );
  }
}
