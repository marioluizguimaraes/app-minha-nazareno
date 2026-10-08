import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/eventos_service.dart';
import '../../utils/data.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/categoria_badge.dart';
import '../../widgets/chip.dart';
import '../../widgets/evento_lista_card.dart';

const _periodos = [
  (chave: PeriodoAgenda.semana, label: 'Semana'),
  (chave: PeriodoAgenda.mes, label: 'Mês'),
  (chave: PeriodoAgenda.bimestre, label: 'Bimestre'),
  (chave: PeriodoAgenda.semestre, label: 'Semestre'),
  (chave: PeriodoAgenda.ano, label: 'Ano'),
];

const _iniciaisDaSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const _categoriasFiltro = <CategoriaEvento?>[null, ...CategoriaEvento.values];

/// Agenda / Listagem de Eventos (RF-020, RF-020a, RF-020b, RF-020c).
/// Espelha app/src/screens/AgendaScreen.tsx.
class AgendaScreen extends ConsumerStatefulWidget {
  const AgendaScreen({super.key});

  @override
  ConsumerState<AgendaScreen> createState() => _AgendaScreenState();
}

class _AgendaScreenState extends ConsumerState<AgendaScreen> {
  PeriodoAgenda _periodo = PeriodoAgenda.semana;
  DateTime _referencia = DateTime.now();
  CategoriaEvento? _categoria;
  List<EventoComPresenca> _eventos = [];
  Set<DateTime> _diasComEvento = {};
  bool _carregando = true;
  final _hoje = DateTime.now();

  EventosService get _service => ref.read(eventosServiceProvider);

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    setState(() => _carregando = true);
    final (inicio, fim) = _service.intervaloDoPeriodo(_periodo, _referencia);
    final resultados = await Future.wait([
      _service.getEventosDoPeriodo(periodo: _periodo, referencia: _referencia, categoria: _categoria),
      _service.getDiasComEvento(inicio, fim),
    ]);
    if (!mounted) return;
    setState(() {
      _eventos = resultados[0] as List<EventoComPresenca>;
      _diasComEvento = resultados[1] as Set<DateTime>;
      _carregando = false;
    });
  }

  void _setPeriodo(PeriodoAgenda periodo) {
    setState(() => _periodo = periodo);
    _carregar();
  }

  void _setCategoria(CategoriaEvento? categoria) {
    setState(() => _categoria = categoria);
    _carregar();
  }

  void _setReferencia(DateTime referencia) {
    setState(() => _referencia = referencia);
    _carregar();
  }

  @override
  Widget build(BuildContext context) {
    final (inicio, fim) = _service.intervaloDoPeriodo(_periodo, _referencia);
    final diasDaSemana = _periodo == PeriodoAgenda.semana
        ? List.generate(7, (i) => inicio.add(Duration(days: i)))
        : <DateTime>[];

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
                      'Agenda',
                      style: TextStyle(
                        fontSize: AppFontSize.xxxl,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  IconButton(
                    onPressed: () => _setReferencia(DateTime.now()),
                    icon: const Icon(Icons.calendar_today_outlined, size: 28, color: AppColors.textPrimary),
                  ),
                ],
              ),
              SizedBox(
                height: 56,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(vertical: AppSpacing.xl),
                  itemCount: _periodos.length,
                  separatorBuilder: (_, _) => const SizedBox(width: AppSpacing.md),
                  itemBuilder: (context, index) {
                    final item = _periodos[index];
                    return AppChip(
                      label: item.label,
                      ativo: _periodo == item.chave,
                      onPressed: () => _setPeriodo(item.chave),
                    );
                  },
                ),
              ),
              Row(
                children: [
                  IconButton(
                    onPressed: () => _setReferencia(_service.deslocarPeriodo(_periodo, _referencia, -1)),
                    icon: const Icon(Icons.chevron_left, size: 24, color: AppColors.textPrimary),
                  ),
                  Expanded(
                    child: Text(
                      intervaloPorExtenso(inicio, fim),
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: AppFontSize.lg,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  IconButton(
                    onPressed: () => _setReferencia(_service.deslocarPeriodo(_periodo, _referencia, 1)),
                    icon: const Icon(Icons.chevron_right, size: 24, color: AppColors.textPrimary),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  OutlinedButton(
                    onPressed: () => _setReferencia(DateTime.now()),
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: AppColors.border),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.lg)),
                    ),
                    child: const Text(
                      'Hoje',
                      style: TextStyle(
                        fontSize: AppFontSize.sm,
                        fontWeight: AppFontWeight.semibold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                ],
              ),
              if (diasDaSemana.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.xl),
                Container(
                  padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg, horizontal: AppSpacing.md),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceCard,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                  ),
                  child: Row(
                    children: [
                      for (var i = 0; i < diasDaSemana.length; i++)
                        Expanded(
                          child: _DiaItem(
                            inicial: _iniciaisDaSemana[i],
                            dia: diasDaSemana[i],
                            ehHoje: _mesmoDia(diasDaSemana[i], _hoje),
                            temEvento: _diasComEvento.contains(
                              DateTime(diasDaSemana[i].year, diasDaSemana[i].month, diasDaSemana[i].day),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
              SizedBox(
                height: 48,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(vertical: AppSpacing.xl),
                  itemCount: _categoriasFiltro.length,
                  separatorBuilder: (_, _) => const SizedBox(width: AppSpacing.md),
                  itemBuilder: (context, index) {
                    final chave = _categoriasFiltro[index];
                    return AppChip(
                      label: chave == null ? 'Todos' : categorias[chave]!.plural,
                      ativo: _categoria == chave,
                      onPressed: () => _setCategoria(chave),
                    );
                  },
                ),
              ),
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (_eventos.isEmpty)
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
                        'Nenhum evento neste período${_categoria != null ? ' para esta categoria' : ''}.',
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                )
              else
                Column(
                  children: [
                    for (final evento in _eventos) ...[
                      EventoListaCard(
                        evento: evento,
                        onPressed: () => context.pushNamed(
                          AppRoutes.eventoDetalhe,
                          pathParameters: {'eventoId': evento.id},
                        ),
                      ),
                      const SizedBox(height: AppSpacing.lg),
                    ],
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}

bool _mesmoDia(DateTime a, DateTime b) => a.year == b.year && a.month == b.month && a.day == b.day;

class _DiaItem extends StatelessWidget {
  const _DiaItem({required this.inicial, required this.dia, required this.ehHoje, required this.temEvento});

  final String inicial;
  final DateTime dia;
  final bool ehHoje;
  final bool temEvento;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(inicial, style: const TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary)),
        const SizedBox(height: AppSpacing.sm),
        Container(
          width: 36,
          height: 36,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: ehHoje ? AppColors.accentOlive : AppColors.transparent,
            shape: BoxShape.circle,
          ),
          child: Text(
            '${dia.day}',
            style: TextStyle(
              fontSize: AppFontSize.md,
              fontWeight: AppFontWeight.semibold,
              color: ehHoje ? AppColors.white : AppColors.textPrimary,
            ),
          ),
        ),
        const SizedBox(height: AppSpacing.sm),
        Container(
          width: 6,
          height: 6,
          decoration: BoxDecoration(
            color: temEvento ? AppColors.accentGold : AppColors.transparent,
            shape: BoxShape.circle,
          ),
        ),
      ],
    );
  }
}
