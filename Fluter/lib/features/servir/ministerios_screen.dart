import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/ministerios_service.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/ministerio_lista_card.dart';

/// Listagem de Ministérios (RF-100, RF-101, RF-102). Espelha
/// app/src/screens/MinisteriosScreen.tsx.
class MinisteriosScreen extends ConsumerStatefulWidget {
  const MinisteriosScreen({super.key});

  @override
  ConsumerState<MinisteriosScreen> createState() => _MinisteriosScreenState();
}

class _MinisteriosScreenState extends ConsumerState<MinisteriosScreen> {
  List<Ministerio> _ministerios = [];
  String _busca = '';
  bool _carregando = true;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final lista = await ref.read(ministeriosServiceProvider).getMinisterios();
    if (!mounted) return;
    setState(() {
      _ministerios = lista;
      _carregando = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final meusMinisterios = _ministerios.where((m) => m.souVoluntario).toList();
    final termo = _busca.trim().toLowerCase();
    final listados = _ministerios.where((m) => termo.isEmpty || m.nome.toLowerCase().contains(termo)).toList();

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.accentOlive,
          onRefresh: _carregar,
          child: ListView(
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xl, vertical: AppSpacing.lg),
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const BrandBadge(),
                  Material(
                    color: AppColors.iconBg,
                    borderRadius: BorderRadius.circular(AppRadius.lg),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(AppRadius.lg),
                      onTap: () => context.goNamed(AppRoutes.escalacao),
                      child: const SizedBox(
                        width: 44,
                        height: 44,
                        child: Icon(Icons.calendar_today_outlined, size: 22, color: AppColors.accentOlive),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              const Text(
                'Servir',
                style: TextStyle(fontSize: AppFontSize.xxxxl, fontWeight: AppFontWeight.bold, color: AppColors.textPrimary),
              ),
              const SizedBox(height: AppSpacing.xs),
              const Text(
                'Use seus dons para edificar a igreja',
                style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
              ),
              const SizedBox(height: AppSpacing.xl),
              Container(
                height: 52,
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                decoration: BoxDecoration(color: AppColors.surfaceCard, borderRadius: BorderRadius.circular(AppRadius.full)),
                child: Row(
                  children: [
                    const Icon(Icons.search, size: 20, color: AppColors.textSecondary),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: TextField(
                        onChanged: (v) => setState(() => _busca = v),
                        style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textPrimary),
                        decoration: const InputDecoration(
                          hintText: 'Buscar ministério',
                          hintStyle: TextStyle(color: AppColors.textSecondary),
                          border: InputBorder.none,
                          isDense: true,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              if (!_carregando)
                Material(
                  color: AppColors.accentDark,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                    onTap: () => context.goNamed(AppRoutes.escalacao),
                    child: Container(
                      margin: const EdgeInsets.only(top: AppSpacing.xl),
                      padding: const EdgeInsets.all(AppSpacing.xl),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'VOCÊ SERVE EM',
                                  style: TextStyle(
                                    fontSize: AppFontSize.xs,
                                    fontWeight: AppFontWeight.bold,
                                    letterSpacing: 1,
                                    color: AppColors.accentGold,
                                  ),
                                ),
                                const SizedBox(height: AppSpacing.sm),
                                Text(
                                  '${meusMinisterios.length} ${meusMinisterios.length == 1 ? 'ministério' : 'ministérios'}',
                                  style: const TextStyle(
                                    fontSize: AppFontSize.xxl,
                                    fontWeight: AppFontWeight.bold,
                                    color: AppColors.white,
                                  ),
                                ),
                                const SizedBox(height: AppSpacing.sm),
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: const [
                                    Text(
                                      'Veja sua escalação completa',
                                      style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.accentGold),
                                    ),
                                    SizedBox(width: AppSpacing.xs),
                                    Icon(Icons.arrow_forward, size: 16, color: AppColors.accentGold),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          const Icon(Icons.favorite, size: 48, color: AppColors.accentGold),
                        ],
                      ),
                    ),
                  ),
                ),
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (listados.isEmpty)
                Container(
                  margin: const EdgeInsets.only(top: AppSpacing.xl),
                  padding: const EdgeInsets.all(AppSpacing.xxl),
                  decoration: BoxDecoration(color: AppColors.surfaceCard, borderRadius: BorderRadius.circular(AppRadius.xl)),
                  child: Column(
                    children: const [
                      Icon(Icons.front_hand_outlined, size: 32, color: AppColors.textSecondary),
                      SizedBox(height: AppSpacing.lg),
                      Text(
                        'Nenhum ministério encontrado.',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: AppFontSize.sm, color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                )
              else
                Padding(
                  padding: const EdgeInsets.only(top: AppSpacing.xl),
                  child: Column(
                    children: [
                      for (final ministerio in listados) ...[
                        MinisterioListaCard(
                          ministerio: ministerio,
                          onPressed: () =>
                              context.pushNamed(AppRoutes.ministerioDetalhe, pathParameters: {'ministerioId': ministerio.id}),
                        ),
                        const SizedBox(height: AppSpacing.lg),
                      ],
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
