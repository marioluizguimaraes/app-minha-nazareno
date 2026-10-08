import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../services/ministerios_service.dart';
import '../../utils/data.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/chip.dart';
import '../../widgets/escala_card.dart';
import '../../widgets/segmented_control.dart';

enum _Aba { proximas, anteriores }

enum _ChavePeriodo { esteMes, proximoMes, todas }

/// Minha Escalação (RF-106, RF-107, RF-108). Espelha
/// app/src/screens/EscalacaoScreen.tsx.
class EscalacaoScreen extends ConsumerStatefulWidget {
  const EscalacaoScreen({super.key});

  @override
  ConsumerState<EscalacaoScreen> createState() => _EscalacaoScreenState();
}

class _EscalacaoScreenState extends ConsumerState<EscalacaoScreen> {
  List<Escala> _escalas = [];
  _Aba _aba = _Aba.proximas;
  _ChavePeriodo _periodo = _ChavePeriodo.esteMes;
  DateTime _referenciaMes = DateTime.now();
  bool _carregando = true;
  String? _salvandoId;
  final _agora = DateTime.now();

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final lista = await ref.read(ministeriosServiceProvider).getMinhaEscalacao();
    if (!mounted) return;
    setState(() {
      _escalas = lista;
      _carregando = false;
    });
  }

  List<Escala> get _listados {
    final porPeriodo = _escalas.where((escala) {
      final data = DateTime.parse(escala.dataHora);
      return _aba == _Aba.proximas ? !data.isBefore(_agora) : data.isBefore(_agora);
    }).toList();

    porPeriodo.sort((a, b) => _aba == _Aba.proximas ? a.dataHora.compareTo(b.dataHora) : b.dataHora.compareTo(a.dataHora));

    if (_aba != _Aba.proximas || _periodo == _ChavePeriodo.todas) return porPeriodo;

    return porPeriodo.where((escala) {
      final data = DateTime.parse(escala.dataHora);
      return data.month == _referenciaMes.month && data.year == _referenciaMes.year;
    }).toList();
  }

  void _selecionarPeriodo(_ChavePeriodo chave) {
    setState(() {
      _periodo = chave;
      if (chave == _ChavePeriodo.esteMes) _referenciaMes = _agora;
      if (chave == _ChavePeriodo.proximoMes) _referenciaMes = DateTime(_agora.year, _agora.month + 1, _agora.day);
    });
  }

  void _deslocarMes(int passos) {
    setState(() => _referenciaMes = DateTime(_referenciaMes.year, _referenciaMes.month + passos, _referenciaMes.day));
  }

  Future<void> _mostrarErro(String titulo, String mensagem) {
    return showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(titulo),
        content: Text(mensagem),
        actions: [TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK'))],
      ),
    );
  }

  Future<void> _confirmar(Escala escala) async {
    setState(() => _salvandoId = escala.id);
    try {
      await ref.read(ministeriosServiceProvider).confirmarEscala(escala.id);
      await _carregar();
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível confirmar presença', '$error');
    } finally {
      if (mounted) setState(() => _salvandoId = null);
    }
  }

  Future<void> _avisarIndisponivel(Escala escala) async {
    final confirmou = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Avisar indisponibilidade'),
        content: Text('Deseja avisar ${escala.ministerio.nome} que não poderá servir em ${escala.funcao}?'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancelar')),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Avisar', style: TextStyle(color: AppColors.accentNotification)),
          ),
        ],
      ),
    );
    if (confirmou != true) return;

    setState(() => _salvandoId = escala.id);
    try {
      await ref.read(ministeriosServiceProvider).avisarIndisponibilidade(escala.id);
      await _carregar();
    } catch (error) {
      if (mounted) await _mostrarErro('Não foi possível enviar o aviso', '$error');
    } finally {
      if (mounted) setState(() => _salvandoId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final listados = _listados;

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
                      'Minha Escalação',
                      style: TextStyle(fontSize: AppFontSize.xxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
              SegmentedControl<_Aba>(
                opcoes: const [
                  SegmentedOption(chave: _Aba.proximas, label: 'Próximas'),
                  SegmentedOption(chave: _Aba.anteriores, label: 'Anteriores'),
                ],
                valor: _aba,
                onChanged: (v) => setState(() => _aba = v),
              ),
              const SizedBox(height: AppSpacing.lg),
              if (_aba == _Aba.proximas) ...[
                SizedBox(
                  height: 48,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.only(bottom: AppSpacing.lg),
                    children: [
                      AppChip(label: 'Este mês', ativo: _periodo == _ChavePeriodo.esteMes, onPressed: () => _selecionarPeriodo(_ChavePeriodo.esteMes)),
                      const SizedBox(width: AppSpacing.md),
                      AppChip(label: 'Próximo mês', ativo: _periodo == _ChavePeriodo.proximoMes, onPressed: () => _selecionarPeriodo(_ChavePeriodo.proximoMes)),
                      const SizedBox(width: AppSpacing.md),
                      AppChip(label: 'Todas', ativo: _periodo == _ChavePeriodo.todas, onPressed: () => _selecionarPeriodo(_ChavePeriodo.todas)),
                    ],
                  ),
                ),
                if (_periodo != _ChavePeriodo.todas)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.md),
                    margin: const EdgeInsets.only(bottom: AppSpacing.lg),
                    decoration: BoxDecoration(color: AppColors.surfaceCard, borderRadius: BorderRadius.circular(AppRadius.lg)),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        IconButton(onPressed: () => _deslocarMes(-1), icon: const Icon(Icons.chevron_left, size: 22, color: AppColors.textPrimary)),
                        Text(mesEAno(_referenciaMes.toIso8601String()), style: const TextStyle(fontSize: AppFontSize.lg, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary)),
                        IconButton(onPressed: () => _deslocarMes(1), icon: const Icon(Icons.chevron_right, size: 22, color: AppColors.textPrimary)),
                      ],
                    ),
                  ),
              ],
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (listados.isEmpty)
                Container(
                  padding: const EdgeInsets.all(AppSpacing.xxl),
                  decoration: BoxDecoration(color: AppColors.surfaceCard, borderRadius: BorderRadius.circular(AppRadius.xl)),
                  child: Column(
                    children: [
                      const Icon(Icons.event_busy_outlined, size: 32, color: AppColors.textSecondary),
                      const SizedBox(height: AppSpacing.lg),
                      Text(
                        _aba == _Aba.proximas ? 'Nenhuma escala futura neste filtro.' : 'Nenhuma escala anterior neste filtro.',
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                )
              else
                Column(
                  children: [
                    for (final escala in listados) ...[
                      EscalaCard(
                        escala: escala,
                        salvando: _salvandoId == escala.id,
                        onConfirmar: () => _confirmar(escala),
                        onAvisarIndisponibilidade: () => _avisarIndisponivel(escala),
                      ),
                      const SizedBox(height: AppSpacing.lg),
                    ],
                    Row(
                      children: const [
                        Expanded(child: Divider(color: AppColors.border)),
                        Padding(
                          padding: EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                          child: Text('Fim da lista', style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
                        ),
                        Expanded(child: Divider(color: AppColors.border)),
                      ],
                    ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}
