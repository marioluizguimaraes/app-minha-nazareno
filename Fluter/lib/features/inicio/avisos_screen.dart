import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/avisos_service.dart';
import '../../widgets/aviso_categoria_badge.dart';
import '../../widgets/aviso_destaque_card.dart';
import '../../widgets/aviso_lista_card.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/chip.dart';

sealed class _Filtro {
  const _Filtro();
}

class _FiltroTodos extends _Filtro {
  const _FiltroTodos();
}

class _FiltroUrgente extends _Filtro {
  const _FiltroUrgente();
}

class _FiltroCategoria extends _Filtro {
  const _FiltroCategoria(this.categoria);
  final CategoriaAviso categoria;
}

bool _mesmoFiltro(_Filtro a, _Filtro b) {
  if (a is _FiltroTodos && b is _FiltroTodos) return true;
  if (a is _FiltroUrgente && b is _FiltroUrgente) return true;
  if (a is _FiltroCategoria && b is _FiltroCategoria) return a.categoria == b.categoria;
  return false;
}

/// Listagem de Avisos (RF-070). Espelha app/src/screens/AvisosScreen.tsx.
class AvisosScreen extends ConsumerStatefulWidget {
  const AvisosScreen({super.key});

  @override
  ConsumerState<AvisosScreen> createState() => _AvisosScreenState();
}

class _AvisosScreenState extends ConsumerState<AvisosScreen> {
  List<Aviso> _avisos = [];
  _Filtro _filtro = const _FiltroTodos();
  bool _carregando = true;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final lista = await ref.read(avisosServiceProvider).getAvisosOrdenados();
    if (!mounted) return;
    setState(() {
      _avisos = lista;
      _carregando = false;
    });
  }

  void _abrir(String id) => context.pushNamed(AppRoutes.avisoDetalhe, pathParameters: {'avisoId': id});

  @override
  Widget build(BuildContext context) {
    // O card de destaque só faz sentido na visão geral — com um filtro
    // específico ativo, a lista já mostra exatamente o que foi pedido.
    final destaque = _filtro is _FiltroTodos && _avisos.isNotEmpty ? _avisos.first : null;
    final resto = destaque != null ? _avisos.skip(1).toList() : _avisos;
    final listados = switch (_filtro) {
      _FiltroTodos() => resto,
      _FiltroUrgente() => resto.where((a) => a.urgente).toList(),
      _FiltroCategoria(categoria: final c) => resto.where((a) => a.categoria == c).toList(),
    };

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
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Avisos',
                          style: TextStyle(
                            fontSize: AppFontSize.xxxl,
                            fontWeight: AppFontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          'Fique por dentro do que está acontecendo',
                          style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              SizedBox(
                height: 48,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(vertical: AppSpacing.xl),
                  children: [
                    AppChip(
                      label: 'Todos',
                      ativo: _mesmoFiltro(_filtro, const _FiltroTodos()),
                      onPressed: () => setState(() => _filtro = const _FiltroTodos()),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    AppChip(
                      label: categoriasAviso[CategoriaAviso.campanhas]!.plural,
                      ativo: _mesmoFiltro(_filtro, const _FiltroCategoria(CategoriaAviso.campanhas)),
                      onPressed: () =>
                          setState(() => _filtro = const _FiltroCategoria(CategoriaAviso.campanhas)),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    AppChip(
                      label: categoriasAviso[CategoriaAviso.institucional]!.plural,
                      ativo: _mesmoFiltro(_filtro, const _FiltroCategoria(CategoriaAviso.institucional)),
                      onPressed: () =>
                          setState(() => _filtro = const _FiltroCategoria(CategoriaAviso.institucional)),
                    ),
                    const SizedBox(width: AppSpacing.md),
                    AppChip(
                      label: 'Urgente',
                      ativo: _mesmoFiltro(_filtro, const _FiltroUrgente()),
                      onPressed: () => setState(() => _filtro = const _FiltroUrgente()),
                    ),
                  ],
                ),
              ),
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else ...[
                if (destaque != null) ...[
                  AvisoDestaqueCard(aviso: destaque, onPressed: () => _abrir(destaque.id)),
                  const SizedBox(height: AppSpacing.xl),
                ],
                if (listados.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(AppSpacing.xxl),
                    decoration: BoxDecoration(
                      color: AppColors.surfaceCard,
                      borderRadius: BorderRadius.circular(AppRadius.xl),
                    ),
                    child: Column(
                      children: const [
                        Icon(Icons.notifications_outlined, size: 32, color: AppColors.textSecondary),
                        SizedBox(height: AppSpacing.lg),
                        Text(
                          'Nenhum aviso neste filtro.',
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  )
                else
                  Column(
                    children: [
                      for (final aviso in listados) ...[
                        AvisoListaCard(aviso: aviso, onPressed: () => _abrir(aviso.id)),
                        const SizedBox(height: AppSpacing.lg),
                      ],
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
