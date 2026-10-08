import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/grupos_service.dart';
import '../../widgets/back_button.dart';
import '../../widgets/brand_badge.dart';
import '../../widgets/grupo_lista_card.dart';

/// Listagem de Pequenos Grupos (RF-030). Espelha
/// app/src/screens/GruposScreen.tsx.
class GruposScreen extends ConsumerStatefulWidget {
  const GruposScreen({super.key});

  @override
  ConsumerState<GruposScreen> createState() => _GruposScreenState();
}

class _GruposScreenState extends ConsumerState<GruposScreen> {
  List<Grupo> _grupos = [];
  String _busca = '';
  bool _carregando = true;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final lista = await ref.read(gruposServiceProvider).getGrupos();
    if (!mounted) return;
    setState(() {
      _grupos = lista;
      _carregando = false;
    });
  }

  Future<void> _pedirAjuda() {
    return showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Fale com a liderança'),
        content: const Text(
          'Esta funcionalidade será construída em uma fase futura. Por enquanto, procure a '
          'liderança pessoalmente ou pelos canais de contato da igreja.',
        ),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK')),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final termo = _busca.trim().toLowerCase();
    final listados = _grupos
        .where((g) =>
            termo.isEmpty || g.nome.toLowerCase().contains(termo) || g.bairro.toLowerCase().contains(termo))
        .toList();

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
                          'Pequenos Grupos',
                          style: TextStyle(
                            fontSize: AppFontSize.xxxl,
                            fontWeight: AppFontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          'Encontre uma célula perto de você',
                          style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
              Container(
                height: 52,
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                decoration: BoxDecoration(
                  color: AppColors.surfaceCard,
                  borderRadius: BorderRadius.circular(AppRadius.full),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.search, size: 20, color: AppColors.textSecondary),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: TextField(
                        onChanged: (v) => setState(() => _busca = v),
                        style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textPrimary),
                        decoration: const InputDecoration(
                          hintText: 'Buscar por bairro ou nome do grupo',
                          hintStyle: TextStyle(color: AppColors.textSecondary),
                          border: InputBorder.none,
                          isDense: true,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                margin: const EdgeInsets.only(top: AppSpacing.xl),
                padding: const EdgeInsets.all(AppSpacing.xl),
                decoration: BoxDecoration(
                  color: AppColors.accentDark,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'AINDA NÃO TEM UM GRUPO?',
                      style: TextStyle(
                        fontSize: AppFontSize.xs,
                        fontWeight: AppFontWeight.semibold,
                        letterSpacing: 1,
                        color: AppColors.accentGold,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.md),
                    const Text(
                      'Fale com a liderança e encontraremos o ideal para você',
                      style: TextStyle(
                        fontSize: AppFontSize.xl,
                        fontWeight: AppFontWeight.bold,
                        color: AppColors.white,
                      ),
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Material(
                      color: AppColors.white,
                      borderRadius: BorderRadius.circular(AppRadius.full),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(AppRadius.full),
                        onTap: _pedirAjuda,
                        child: const Padding(
                          padding: EdgeInsets.symmetric(horizontal: AppSpacing.xxl, vertical: AppSpacing.md),
                          child: Text(
                            'Pedir Ajuda',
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
              if (_carregando)
                const Padding(
                  padding: EdgeInsets.only(top: AppSpacing.xxl),
                  child: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
                )
              else if (listados.isEmpty)
                Container(
                  margin: const EdgeInsets.only(top: AppSpacing.xl),
                  padding: const EdgeInsets.all(AppSpacing.xxl),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceCard,
                    borderRadius: BorderRadius.circular(AppRadius.xl),
                  ),
                  child: Column(
                    children: const [
                      Icon(Icons.people_outline, size: 32, color: AppColors.textSecondary),
                      SizedBox(height: AppSpacing.lg),
                      Text(
                        'Nenhum grupo encontrado.',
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
                      for (final grupo in listados) ...[
                        GrupoListaCard(
                          grupo: grupo,
                          onPressed: () =>
                              context.pushNamed(AppRoutes.grupoDetalhe, pathParameters: {'grupoId': grupo.id}),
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
