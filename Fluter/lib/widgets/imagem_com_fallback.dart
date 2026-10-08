import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// Imagem de conteúdo com espaço reservado.
///
/// Enquanto o banco de dados não existe, a maioria dos registros não tem
/// `imagemUrl`. Em vez de deixar um buraco no layout, o componente ocupa a
/// mesma área com um container cinza e o ícone de "imagem indisponível" —
/// assim o card já nasce com as dimensões finais, e quando a URL real chegar
/// do backend nada mais precisa mudar na tela.
///
/// O fallback também cobre o caso de a URL existir mas falhar ao carregar.
/// Espelha app/src/components/ImagemComFallback.tsx.
class ImagemComFallback extends StatelessWidget {
  const ImagemComFallback({
    super.key,
    this.uri,
    this.width,
    this.height,
    this.borderRadius,
    this.child,
    this.iconSize = 32,
    this.fit = BoxFit.cover,
  });

  final String? uri;
  final double? width;
  final double? height;
  final BorderRadius? borderRadius;
  final Widget? child;
  final double iconSize;
  final BoxFit fit;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: borderRadius ?? BorderRadius.zero,
      child: Container(
        width: width,
        height: height,
        color: AppColors.imagemFallbackBg,
        child: Stack(
          fit: StackFit.expand,
          children: [
            if (uri != null)
              Image.network(
                uri!,
                fit: fit,
                errorBuilder: (context, error, stackTrace) => _Fallback(iconSize: iconSize),
              )
            else
              _Fallback(iconSize: iconSize),
            ?child,
          ],
        ),
      ),
    );
  }
}

class _Fallback extends StatelessWidget {
  const _Fallback({required this.iconSize});

  final double iconSize;

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.imagemFallbackBg,
      alignment: Alignment.center,
      child: Icon(Icons.image_outlined, size: iconSize, color: AppColors.textSecondary),
    );
  }
}
