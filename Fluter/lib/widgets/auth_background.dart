import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// `form` = blob discreto no canto; `success` = blob amplo de celebração.
enum AuthBackgroundVariant { form, success }

/// Fundo das telas de Login/Cadastro: creme quente com o elemento decorativo
/// orgânico (blob laranja/dourado) descrito na seção 3.3 do Design System.
/// Espelha app/src/components/AuthBackground.tsx.
class AuthBackground extends StatelessWidget {
  const AuthBackground({super.key, required this.child, this.variant = AuthBackgroundVariant.form});

  final Widget child;
  final AuthBackgroundVariant variant;

  String get _asset => switch (variant) {
        AuthBackgroundVariant.form => 'assets/images/bg/bg-cadastro.png',
        AuthBackgroundVariant.success => 'assets/images/bg/bg-cadastro-confirmado.png',
      };

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.bgPrimary,
        image: DecorationImage(image: AssetImage(_asset), fit: BoxFit.cover),
      ),
      // Material: as telas de Cadastro/Login usam AuthBackground como raiz,
      // sem Scaffold — TextField e InkWell precisam de um ancestral Material.
      child: Material(
        type: MaterialType.transparency,
        child: SafeArea(child: child),
      ),
    );
  }
}
