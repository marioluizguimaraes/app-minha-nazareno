import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';
import '../services/versiculos_service.dart';
import 'imagem_com_fallback.dart';

/// Carrossel "Palavra do Dia" com múltiplos slides (RF-003).
/// Espelha app/src/components/PalavraDoDiaCarrossel.tsx.
class PalavraDoDiaCarrossel extends StatefulWidget {
  const PalavraDoDiaCarrossel({super.key, required this.versiculos});

  final List<Versiculo> versiculos;

  @override
  State<PalavraDoDiaCarrossel> createState() => _PalavraDoDiaCarrosselState();
}

class _PalavraDoDiaCarrosselState extends State<PalavraDoDiaCarrossel> {
  final _controller = PageController();
  int _indiceAtual = 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 230,
          child: PageView.builder(
            controller: _controller,
            itemCount: widget.versiculos.length,
            onPageChanged: (indice) => setState(() => _indiceAtual = indice),
            itemBuilder: (context, index) {
              final versiculo = widget.versiculos[index];
              return ImagemComFallback(
                uri: versiculo.imagemUrl,
                borderRadius: BorderRadius.circular(AppRadius.xl),
                iconSize: 40,
                child: Stack(
                  children: [
                    // Sem imagem o card fica navy sólido; com imagem, o navy vira véu.
                    Container(color: const Color(0xD1061120)),
                    Padding(
                      padding: const EdgeInsets.all(AppSpacing.xl),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Text(
                            'PALAVRA DO DIA',
                            style: TextStyle(
                              fontSize: AppFontSize.xs,
                              fontWeight: AppFontWeight.semibold,
                              letterSpacing: 1.5,
                              color: AppColors.accentGold,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.md),
                          Text(
                            versiculo.texto,
                            style: const TextStyle(
                              fontSize: AppFontSize.xl,
                              fontWeight: AppFontWeight.semibold,
                              color: AppColors.white,
                              height: 30 / 20,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.md),
                          Text(
                            versiculo.referencia,
                            style: const TextStyle(
                              fontSize: AppFontSize.md,
                              fontWeight: AppFontWeight.medium,
                              color: AppColors.accentGold,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var i = 0; i < widget.versiculos.length; i++) ...[
              if (i > 0) const SizedBox(width: AppSpacing.sm),
              Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: i == _indiceAtual ? AppColors.accentOlive : AppColors.stepInactive,
                ),
              ),
            ],
          ],
        ),
      ],
    );
  }
}
