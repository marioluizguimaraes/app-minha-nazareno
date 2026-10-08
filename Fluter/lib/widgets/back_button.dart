import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// Seta de voltar circular usada no topo das telas do fluxo de cadastro.
/// Espelha app/src/components/BackButton.tsx.
class AppBackButton extends StatelessWidget {
  const AppBackButton({super.key, this.onPressed});

  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surfaceCard,
      shape: const CircleBorder(),
      elevation: 3,
      shadowColor: Colors.black.withValues(alpha: 0.08),
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onPressed,
        child: const SizedBox(
          width: 44,
          height: 44,
          child: Icon(Icons.arrow_back, size: 20, color: AppColors.accentOlive),
        ),
      ),
    );
  }
}
