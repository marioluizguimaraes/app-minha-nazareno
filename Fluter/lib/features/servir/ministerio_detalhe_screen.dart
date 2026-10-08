import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart' show Share;

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/ministerios_service.dart';
import '../../utils/data.dart';
import '../../widgets/avatar.dart';
import '../../widgets/button.dart';
import '../../widgets/imagem_com_fallback.dart';

const _maxAvataresLista = 5;
const _maxEquipeVisivel = 9;

/// Detalhe do Ministério (RF-103, RF-104, RF-105).
///
/// Suporta dois estados, no mesmo padrão do Detalhe do Grupo: visitante
/// (botão "Quero Servir") e voluntário (seção "Minha Escalação neste
/// Ministério", com acesso à tela completa de Escalação). Espelha
/// app/src/screens/MinisterioDetalheScreen.tsx.
class MinisterioDetalheScreen extends ConsumerStatefulWidget {
  const MinisterioDetalheScreen({super.key, required this.ministerioId});

  final String ministerioId;

  @override
  ConsumerState<MinisterioDetalheScreen> createState() => _MinisterioDetalheScreenState();
}

class _MinisterioDetalheScreenState extends ConsumerState<MinisterioDetalheScreen> {
  Ministerio? _ministerio;
  Escala? _proximaEscala;
  bool _solicitando = false;
  bool _saindo = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final service = ref.read(ministeriosServiceProvider);
    final resultados = await Future.wait([
      service.getMinisterioPorId(widget.ministerioId),
      service.getProximaEscalaDoMinisterio(widget.ministerioId),
    ]);
    if (!mounted) return;
    setState(() {
      _ministerio = resultados[0] as Ministerio?;
      _proximaEscala = resultados[1] as Escala?;
    });
  }

  Future<void> _mostrarAviso(String titulo, String mensagem) {
    return showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(titulo),
        content: Text(mensagem),
        actions: [TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK'))],
      ),
    );
  }

  Future<void> _compartilhar() async {
    final ministerio = _ministerio;
    if (ministerio == null) return;
    await Share.share(
      '${ministerio.nome}\nLíder: ${ministerio.lider.nome}\n${diasAtuacaoPorExtenso(ministerio.diasAtuacao)}',
    );
  }

  Future<void> _quererServir() async {
    final ministerio = _ministerio;
    if (ministerio == null) return;
    setState(() => _solicitando = true);
    try {
      await ref.read(ministeriosServiceProvider).solicitarInscricao(ministerio.id);
      if (mounted) {
        await _mostrarAviso(
          'Solicitação enviada!',
          '${ministerio.lider.nome} vai analisar seu pedido para servir no ${ministerio.nome}.',
        );
      }
      if (mounted) setState(() {});
    } catch (error) {
      if (mounted) await _mostrarAviso('Não foi possível enviar sua solicitação', '$error');
    } finally {
      if (mounted) setState(() => _solicitando = false);
    }
  }

  Future<void> _confirmarSaida() async {
    final ministerio = _ministerio;
    if (ministerio == null) return;
    final confirmou = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Sair do ministério'),
        content: Text('Tem certeza que deseja sair do ${ministerio.nome}?'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancelar')),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Sair', style: TextStyle(color: AppColors.accentNotification)),
          ),
        ],
      ),
    );
    if (confirmou != true) return;

    setState(() => _saindo = true);
    try {
      await ref.read(ministeriosServiceProvider).sairDoMinisterio(ministerio.id);
      await _carregar();
    } catch (error) {
      if (mounted) await _mostrarAviso('Não foi possível sair do ministério', '$error');
    } finally {
      if (mounted) setState(() => _saindo = false);
    }
  }

  Future<void> _falarComLider() {
    return _mostrarAviso('Falar com o líder', 'Esta funcionalidade será construída em uma fase futura.');
  }

  @override
  Widget build(BuildContext context) {
    final ministerio = _ministerio;
    if (ministerio == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    final solicitacaoPendente = ref.read(ministeriosServiceProvider).temSolicitacaoPendente(ministerio.id);
    final equipeVisivel = ministerio.voluntarios.take(_maxEquipeVisivel).toList();
    final equipeRestante = ministerio.voluntarios.length - equipeVisivel.length;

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
                uri: ministerio.imagemUrl,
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
                    Container(
                      margin: const EdgeInsets.only(left: AppSpacing.xl, bottom: AppSpacing.xxl + AppSpacing.md),
                      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
                      decoration: BoxDecoration(color: AppColors.accentDark, borderRadius: BorderRadius.circular(AppRadius.md)),
                      child: Text(
                        ministerio.categoriaLabel.toUpperCase(),
                        style: const TextStyle(
                          fontSize: AppFontSize.xs,
                          fontWeight: AppFontWeight.semibold,
                          letterSpacing: 1,
                          color: AppColors.white,
                        ),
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
                  if (ministerio.souVoluntario)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.sm),
                      decoration: BoxDecoration(
                        color: AppColors.categoriaCultoBg,
                        borderRadius: BorderRadius.circular(AppRadius.full),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: const [
                          Icon(Icons.check_circle, size: 16, color: AppColors.accentOlive),
                          SizedBox(width: AppSpacing.xs),
                          Text(
                            'Você serve aqui',
                            style: TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.semibold, color: AppColors.accentOlive),
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    ministerio.nome,
                    style: const TextStyle(fontSize: AppFontSize.xxxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.person_outline, text: 'Líder: ${ministerio.lider.nome}'),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.calendar_today_outlined, text: diasAtuacaoPorExtenso(ministerio.diasAtuacao)),
                  const SizedBox(height: AppSpacing.md),
                  Row(
                    children: [
                      SizedBox(
                        width: 36.0 + (ministerio.voluntarios.take(_maxAvataresLista).length - 1).clamp(0, 999) * 24.0,
                        height: 36,
                        child: Stack(
                          children: [
                            for (var i = 0; i < ministerio.voluntarios.take(_maxAvataresLista).length; i++)
                              Positioned(
                                left: i * 24.0,
                                child: Container(
                                  decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: AppColors.bgPrimary, width: 2)),
                                  child: Avatar(nome: ministerio.voluntarios[i].nome, fotoUrl: ministerio.voluntarios[i].fotoUrl, size: 36),
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(width: AppSpacing.md),
                      Text(
                        '${ministerio.voluntarios.length} ${ministerio.voluntarios.length == 1 ? 'voluntário' : 'voluntários'}',
                        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                      if (!ministerio.souVoluntario && ministerio.aceitaNovosVoluntarios) ...[
                        const Spacer(),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                          decoration: BoxDecoration(color: AppColors.iconBg, borderRadius: BorderRadius.circular(AppRadius.full)),
                          child: const Text(
                            'Aceita novos voluntários',
                            style: TextStyle(fontSize: AppFontSize.xs, fontWeight: AppFontWeight.semibold, color: AppColors.textPrimary),
                          ),
                        ),
                      ],
                    ],
                  ),
                  if (ministerio.souVoluntario) ...[
                    const SizedBox(height: AppSpacing.lg),
                    Container(
                      padding: const EdgeInsets.all(AppSpacing.xl),
                      decoration: BoxDecoration(color: AppColors.accentDark, borderRadius: BorderRadius.circular(AppRadius.xl)),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'SUA PRÓXIMA ESCALA',
                                  style: TextStyle(fontSize: AppFontSize.xs, fontWeight: AppFontWeight.bold, letterSpacing: 1, color: AppColors.accentGold),
                                ),
                                const SizedBox(height: AppSpacing.sm),
                                if (_proximaEscala != null) ...[
                                  Text(
                                    diaSemanaEDataEHora(_proximaEscala!.dataHora),
                                    style: const TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.white),
                                  ),
                                  const SizedBox(height: AppSpacing.sm),
                                  Row(
                                    children: [
                                      const Icon(Icons.person_outline, size: 16, color: AppColors.white),
                                      const SizedBox(width: AppSpacing.sm),
                                      Text('Função: ${_proximaEscala!.funcao}', style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.white)),
                                    ],
                                  ),
                                ] else
                                  const Text(
                                    'Nenhuma escala futura por aqui.',
                                    style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.white),
                                  ),
                                const SizedBox(height: AppSpacing.sm),
                                Material(
                                  color: AppColors.white,
                                  borderRadius: BorderRadius.circular(AppRadius.full),
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(AppRadius.full),
                                    onTap: () => context.goNamed(AppRoutes.escalacao),
                                    child: const Padding(
                                      padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.md),
                                      child: Text(
                                        'Ver Minha Escalação Completa',
                                        style: TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const Icon(Icons.calendar_today, size: 40, color: AppColors.accentGold),
                        ],
                      ),
                    ),
                  ],
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text('Sobre o ministério', style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary)),
                  const SizedBox(height: AppSpacing.md),
                  Text(ministerio.descricao, style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary, height: 24 / 16)),
                  if (!ministerio.souVoluntario && ministerio.oQueVaiFazer.isNotEmpty) ...[
                    const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                    const Text('O que você vai fazer', style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary)),
                    const SizedBox(height: AppSpacing.md),
                    for (final item in ministerio.oQueVaiFazer)
                      Padding(
                        padding: const EdgeInsets.only(bottom: AppSpacing.md),
                        child: Row(
                          children: [
                            const Icon(Icons.check_circle, size: 20, color: AppColors.accentOlive),
                            const SizedBox(width: AppSpacing.md),
                            Expanded(child: Text(item, style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary))),
                          ],
                        ),
                      ),
                  ],
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text('Líder do ministério', style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary)),
                  const SizedBox(height: AppSpacing.md),
                  Container(
                    padding: const EdgeInsets.all(AppSpacing.lg),
                    decoration: BoxDecoration(borderRadius: BorderRadius.circular(AppRadius.xl), border: Border.all(color: AppColors.border)),
                    child: Row(
                      children: [
                        Avatar(nome: ministerio.lider.nome, fotoUrl: ministerio.lider.fotoUrl, size: 52),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(ministerio.lider.nome, style: const TextStyle(fontSize: AppFontSize.md, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary)),
                              Text('Líder desde ${ministerio.liderDesde}', style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
                            ],
                          ),
                        ),
                        if (ministerio.souVoluntario)
                          OutlinedButton.icon(
                            onPressed: _falarComLider,
                            style: OutlinedButton.styleFrom(
                              side: const BorderSide(color: AppColors.accentOlive, width: 1.5),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.full)),
                            ),
                            icon: const Icon(Icons.chat_bubble_outline, size: 16, color: AppColors.accentOlive),
                            label: const Text('Falar com o líder', style: TextStyle(fontSize: AppFontSize.xs, fontWeight: AppFontWeight.bold, color: AppColors.accentOlive)),
                          ),
                      ],
                    ),
                  ),
                  if (ministerio.souVoluntario) ...[
                    const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                    Text(
                      'Equipe (${ministerio.voluntarios.length})',
                      style: const TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Wrap(
                      spacing: AppSpacing.lg,
                      runSpacing: AppSpacing.lg,
                      children: [
                        for (final pessoa in equipeVisivel)
                          SizedBox(
                            width: 72,
                            child: Column(
                              children: [
                                Avatar(nome: pessoa.nome, fotoUrl: pessoa.fotoUrl, size: 56),
                                const SizedBox(height: AppSpacing.sm),
                                Text(pessoa.nome.split(' ').first, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: AppFontSize.xs, color: AppColors.textSecondary)),
                              ],
                            ),
                          ),
                        if (equipeRestante > 0)
                          SizedBox(
                            width: 72,
                            child: Column(
                              children: [
                                Container(
                                  width: 56,
                                  height: 56,
                                  alignment: Alignment.center,
                                  decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
                                  child: Text('+$equipeRestante', style: const TextStyle(fontSize: AppFontSize.sm, fontWeight: AppFontWeight.bold, color: AppColors.accentOlive)),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ],
                  if (!ministerio.souVoluntario) ...[
                    const SizedBox(height: AppSpacing.md),
                    Row(
                      children: const [
                        Icon(Icons.info_outline, size: 20, color: AppColors.accentOlive),
                        SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Text(
                            'Sua solicitação será enviada ao líder para aprovação',
                            style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                          ),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(color: AppColors.bgPrimary, border: Border(top: BorderSide(color: AppColors.divider))),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.lg),
            child: ministerio.souVoluntario
                ? AppButton(label: 'Sair do Ministério', variant: ButtonVariant.destrutivo, loading: _saindo, onPressed: _confirmarSaida)
                : AppButton(
                    label: solicitacaoPendente ? 'Solicitação enviada' : 'Quero Servir',
                    disabled: solicitacaoPendente || !ministerio.aceitaNovosVoluntarios,
                    loading: _solicitando,
                    onPressed: _quererServir,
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
        child: SizedBox(width: 44, height: 44, child: Icon(icon, size: 20, color: AppColors.textPrimary)),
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
      children: [
        Icon(icon, size: 20, color: AppColors.textSecondary),
        const SizedBox(width: AppSpacing.md),
        Expanded(child: Text(text, style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary))),
      ],
    );
  }
}
