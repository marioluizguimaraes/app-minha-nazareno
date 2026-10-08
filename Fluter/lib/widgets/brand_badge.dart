import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// `selo` = quadrado arredondado (telas internas); `logo` = círculo (Login/Splash).
enum BrandBadgeVariant { selo, logo }

/// Selo de marca — seção 3.3 do Design System. Espelha
/// app/src/components/BrandBadge.tsx.
///
/// A logo real da Nazasul ainda não foi disponibilizada; por isso usamos um
/// ícone de cruz como placeholder, igual ao componente React original —
/// quando o arquivo real chegar, basta trocar o conteúdo deste widget.
class BrandBadge extends StatelessWidget {
  const BrandBadge({super.key, this.size = 32, this.variant = BrandBadgeVariant.selo});

  final double size;
  final BrandBadgeVariant variant;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: AppColors.accentDark,
        borderRadius: BorderRadius.circular(
          variant == BrandBadgeVariant.logo ? size / 2 : size * 0.28,
        ),
      ),
      child: Icon(Icons.church, size: size * 0.55, color: AppColors.white),
    );
  }
}
