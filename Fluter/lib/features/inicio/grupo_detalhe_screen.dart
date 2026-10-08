import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart' show Share;

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/grupos_service.dart';
import '../../utils/data.dart';
import '../../widgets/avatar.dart';
import '../../widgets/button.dart';
import '../../widgets/imagem_com_fallback.dart';

const _maxAvataresLista = 5;
const _maxMembrosVisivel = 7;

/// Detalhe do Pequeno Grupo (RF-031, RF-033).
///
/// Suporta dois estados na mesma tela: visitante (botão "Quero Participar")
/// e membro (seção "Líder do grupo" com botão "Falar com o líder", grid de
/// membros e "Sair do Grupo"), conforme `souMembro` resolvido pelo service.
/// Espelha app/src/screens/GrupoDetalheScreen.tsx.
class GrupoDetalheScreen extends ConsumerStatefulWidget {
  const GrupoDetalheScreen({super.key, required this.grupoId});

  final String grupoId;

  @override
  ConsumerState<GrupoDetalheScreen> createState() => _GrupoDetalheScreenState();
}

class _GrupoDetalheScreenState extends ConsumerState<GrupoDetalheScreen> {
  Grupo? _grupo;
  bool _solicitando = false;
  bool _saindo = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final encontrado = await ref.read(gruposServiceProvider).getGrupoPorId(widget.grupoId);
    if (mounted) setState(() => _grupo = encontrado);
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
    final grupo = _grupo;
    if (grupo == null) return;
    await Share.share('${grupo.nome}\n${recorrenciaSemanal(grupo.diaSemana, grupo.horario)}\n${grupo.endereco}');
  }

  Future<void> _quererParticipar() async {
    final grupo = _grupo;
    if (grupo == null) return;
    setState(() => _solicitando = true);
    try {
      final rotuloLider = grupo.lideres.length > 1
          ? 'Os líderes'
          : (grupo.lideres.isNotEmpty ? grupo.lideres.first.nome : '');
      await ref.read(gruposServiceProvider).solicitarParticipacao(grupo.id);
      if (mounted) {
        await _mostrarAviso(
          'Solicitação enviada!',
          '$rotuloLider vai analisar seu pedido para participar do ${grupo.nome}.',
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
    final grupo = _grupo;
    if (grupo == null) return;
    final confirmou = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Sair do grupo'),
        content: Text('Tem certeza que deseja sair do ${grupo.nome}?'),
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
      await ref.read(gruposServiceProvider).sairDoGrupo(grupo.id);
      await _carregar();
    } catch (error) {
      if (mounted) await _mostrarAviso('Não foi possível sair do grupo', '$error');
    } finally {
      if (mounted) setState(() => _saindo = false);
    }
  }

  Future<void> _falarComLider() {
    return _mostrarAviso('Falar com o líder', 'Esta funcionalidade será construída em uma fase futura.');
  }

  @override
  Widget build(BuildContext context) {
    final grupo = _grupo;
    if (grupo == null) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    final solicitacaoPendente = ref.read(gruposServiceProvider).temSolicitacaoPendente(grupo.id);
    final rotuloLider = grupo.lideres.length > 1 ? 'Líderes' : 'Líder';
    final nomesLideres = grupo.lideres.map((l) => l.nome).join(' e ');
    final membrosVisiveis = grupo.membros.take(_maxMembrosVisivel).toList();
    final membrosRestantes = grupo.membros.length - membrosVisiveis.length;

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
                uri: grupo.imagemUrl,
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
                      decoration: BoxDecoration(
                        color: AppColors.accentDark,
                        borderRadius: BorderRadius.circular(AppRadius.md),
                      ),
                      child: Text(
                        grupo.categoria.toUpperCase(),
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
                  Text(
                    grupo.nome,
                    style: const TextStyle(
                      fontSize: AppFontSize.xxxl,
                      fontWeight: AppFontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.person_outline, text: '$rotuloLider: $nomesLideres'),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.calendar_today_outlined, text: recorrenciaSemanal(grupo.diaSemana, grupo.horario)),
                  const SizedBox(height: AppSpacing.md),
                  _InfoRow(icon: Icons.location_on_outlined, text: grupo.endereco),
                  const SizedBox(height: AppSpacing.md),
                  Row(
                    children: [
                      SizedBox(
                        width: 36.0 + (grupo.membros.take(_maxAvataresLista).length - 1).clamp(0, 999) * 24.0,
                        height: 36,
                        child: Stack(
                          children: [
                            for (var i = 0; i < grupo.membros.take(_maxAvataresLista).length; i++)
                              Positioned(
                                left: i * 24.0,
                                child: Container(
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    border: Border.all(color: AppColors.bgPrimary, width: 2),
                                  ),
                                  child: Avatar(
                                    nome: grupo.membros[i].nome,
                                    fotoUrl: grupo.membros[i].fotoUrl,
                                    size: 36,
                                  ),
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(width: AppSpacing.md),
                      Text(
                        '${grupo.membros.length} ${grupo.membros.length == 1 ? 'membro' : 'membros'}',
                        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                      if (!grupo.souMembro && grupo.aceitaNovosMembros) ...[
                        const Spacer(),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                          decoration: BoxDecoration(
                            color: AppColors.iconBg,
                            borderRadius: BorderRadius.circular(AppRadius.full),
                          ),
                          child: const Text(
                            'Aceita novos membros',
                            style: TextStyle(
                              fontSize: AppFontSize.xs,
                              fontWeight: AppFontWeight.semibold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text(
                    'Sobre o grupo',
                    style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(
                    grupo.descricao,
                    style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary, height: 24 / 16),
                  ),
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text(
                    'Líder do grupo',
                    style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Container(
                    padding: const EdgeInsets.all(AppSpacing.lg),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(AppRadius.xl),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Row(
                      children: [
                        Avatar(
                          nome: grupo.lideres.isNotEmpty ? grupo.lideres.first.nome : '',
                          fotoUrl: grupo.lideres.isNotEmpty ? grupo.lideres.first.fotoUrl : null,
                          size: 52,
                        ),
                        const SizedBox(width: AppSpacing.md),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                nomesLideres,
                                style: const TextStyle(
                                  fontSize: AppFontSize.md,
                                  fontWeight: AppFontWeight.bold,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              Text(
                                'Líder desde ${grupo.liderDesde}',
                                style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                              ),
                            ],
                          ),
                        ),
                        if (grupo.souMembro)
                          OutlinedButton.icon(
                            onPressed: _falarComLider,
                            style: OutlinedButton.styleFrom(
                              side: const BorderSide(color: AppColors.accentOlive, width: 1.5),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.full)),
                            ),
                            icon: const Icon(Icons.chat_bubble_outline, size: 16, color: AppColors.accentOlive),
                            label: const Text(
                              'Falar com o líder',
                              style: TextStyle(
                                fontSize: AppFontSize.xs,
                                fontWeight: AppFontWeight.bold,
                                color: AppColors.accentOlive,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (grupo.souMembro && grupo.membros.isNotEmpty) ...[
                    const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                    Text(
                      'Membros (${grupo.membros.length})',
                      style: const TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    Wrap(
                      spacing: AppSpacing.lg,
                      runSpacing: AppSpacing.lg,
                      children: [
                        for (final pessoa in membrosVisiveis)
                          SizedBox(
                            width: 72,
                            child: Column(
                              children: [
                                Avatar(nome: pessoa.nome, fotoUrl: pessoa.fotoUrl, size: 56),
                                const SizedBox(height: AppSpacing.sm),
                                Text(
                                  pessoa.nome.split(' ').first,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: AppFontSize.xs, color: AppColors.textSecondary),
                                ),
                              ],
                            ),
                          ),
                        if (membrosRestantes > 0)
                          SizedBox(
                            width: 72,
                            child: Column(
                              children: [
                                Container(
                                  width: 56,
                                  height: 56,
                                  alignment: Alignment.center,
                                  decoration: const BoxDecoration(color: AppColors.iconBg, shape: BoxShape.circle),
                                  child: Text(
                                    '+$membrosRestantes',
                                    style: const TextStyle(
                                      fontSize: AppFontSize.sm,
                                      fontWeight: AppFontWeight.bold,
                                      color: AppColors.accentOlive,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ],
                  const Divider(height: AppSpacing.xxl * 2, color: AppColors.divider),
                  const Text(
                    'Localização',
                    style: TextStyle(fontSize: AppFontSize.xl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  ImagemComFallback(
                    uri: grupo.mapaUrl,
                    width: double.infinity,
                    height: 180,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                    iconSize: 32,
                    child: Center(
                      child: Container(
                        width: 52,
                        height: 52,
                        decoration: const BoxDecoration(color: AppColors.surfaceCard, shape: BoxShape.circle),
                        child: const Icon(Icons.location_on, size: 28, color: AppColors.accentOlive),
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Text(grupo.endereco, style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
                  if (!grupo.souMembro) ...[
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
        decoration: const BoxDecoration(
          color: AppColors.bgPrimary,
          border: Border(top: BorderSide(color: AppColors.divider)),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.lg),
            child: grupo.souMembro
                ? AppButton(
                    label: 'Sair do Grupo',
                    variant: ButtonVariant.destrutivo,
                    loading: _saindo,
                    onPressed: _confirmarSaida,
                  )
                : AppButton(
                    label: solicitacaoPendente ? 'Solicitação enviada' : 'Quero Participar',
                    disabled: solicitacaoPendente || !grupo.aceitaNovosMembros,
                    loading: _solicitando,
                    onPressed: _quererParticipar,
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
