import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// Bottom Tab Bar — 5 abas fixas (RF-007, seção 2.1).
/// Espelha app/src/navigation/AppTabs.tsx, agora sobre um
/// StatefulShellRoute.indexedStack (cada aba mantém sua própria pilha).
class AppTabsScaffold extends StatelessWidget {
  const AppTabsScaffold({super.key, required this.navigationShell});

  final StatefulNavigationShell navigationShell;

  static const _itens = [
    (label: 'Início', ativo: Icons.home, inativo: Icons.home_outlined),
    (label: 'Servir', ativo: Icons.front_hand, inativo: Icons.front_hand_outlined),
    (label: 'Conteúdos', ativo: Icons.play_circle, inativo: Icons.play_circle_outline),
    (label: 'Dízimos', ativo: Icons.favorite, inativo: Icons.favorite_outline),
    (label: 'Perfil', ativo: Icons.person, inativo: Icons.person_outline),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          color: AppColors.surfaceCard,
          border: Border(top: BorderSide(color: AppColors.divider)),
        ),
        child: SafeArea(
          child: BottomNavigationBar(
            currentIndex: navigationShell.currentIndex,
            onTap: (index) => navigationShell.goBranch(
              index,
              initialLocation: index == navigationShell.currentIndex,
            ),
            type: BottomNavigationBarType.fixed,
            backgroundColor: AppColors.surfaceCard,
            selectedItemColor: AppColors.accentOlive,
            unselectedItemColor: AppColors.textSecondary,
            selectedFontSize: AppFontSize.xs,
            unselectedFontSize: AppFontSize.xs,
            elevation: 0,
            items: [
              for (final item in _itens)
                BottomNavigationBarItem(
                  icon: Icon(item.inativo),
                  activeIcon: Icon(item.ativo),
                  label: item.label,
                ),
            ],
          ),
        ),
      ),
    );
  }
}
