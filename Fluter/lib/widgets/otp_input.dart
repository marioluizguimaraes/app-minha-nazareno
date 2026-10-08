import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// Caixas de dígito para código OTP, com avanço e retrocesso automáticos
/// entre os campos. O valor é mantido como uma única string pela tela.
/// Espelha app/src/components/OtpInput.tsx — aqui implementado com um único
/// TextField "invisível" sobrepondo as caixas, idiomático em Flutter.
class OtpInput extends StatefulWidget {
  const OtpInput({super.key, this.length = 6, required this.value, required this.onChanged});

  /// Quantidade de dígitos. Padrão 6 (RF-013a).
  final int length;
  final String value;
  final ValueChanged<String> onChanged;

  @override
  State<OtpInput> createState() => _OtpInputState();
}

class _OtpInputState extends State<OtpInput> {
  late final _controller = TextEditingController(text: widget.value);
  late final _focusNode = FocusNode();

  @override
  void didUpdateWidget(covariant OtpInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != _controller.text) {
      _controller.text = widget.value;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final digits = widget.value.padRight(widget.length).split('');

    return GestureDetector(
      onTap: () => _focusNode.requestFocus(),
      child: Stack(
        children: [
          Row(
            children: [
              for (var i = 0; i < widget.length; i++) ...[
                if (i > 0) const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: AnimatedBuilder(
                    animation: _focusNode,
                    builder: (context, _) {
                      final isFocused = _focusNode.hasFocus && widget.value.length == i;
                      return Container(
                        height: 60,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(AppRadius.lg),
                          border: Border.all(
                            color: isFocused ? AppColors.accentOlive : AppColors.stepInactive,
                            width: 1.5,
                          ),
                          color: isFocused ? AppColors.surfaceCard : AppColors.inputBg,
                        ),
                        child: Text(
                          digits[i].trim(),
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: AppFontWeight.medium,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ],
          ),
          // Campo real, invisível: concentra o teclado e o estado do código.
          Positioned.fill(
            child: Opacity(
              opacity: 0,
              child: TextField(
                controller: _controller,
                focusNode: _focusNode,
                keyboardType: TextInputType.number,
                inputFormatters: [
                  FilteringTextInputFormatter.digitsOnly,
                  LengthLimitingTextInputFormatter(widget.length),
                ],
                onChanged: widget.onChanged,
                showCursor: false,
                decoration: const InputDecoration(border: InputBorder.none),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
