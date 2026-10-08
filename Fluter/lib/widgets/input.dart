import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// `preenchido` = fundo cinza claro com ícone em círculo bege (Cadastro).
/// `contornado` = fundo branco com borda fina e ícone solto (Login).
enum InputVariant { preenchido, contornado }

/// Campo de formulário do Design System (seção 3.4): sem borda dura, fundo
/// cinza muito claro e ícone circular bege à esquerda.
/// Espelha app/src/components/Input.tsx — a visibilidade da senha é estado
/// interno, a tela não precisa gerenciá-la.
class AppInput extends StatefulWidget {
  const AppInput({
    super.key,
    required this.label,
    required this.icon,
    required this.placeholder,
    required this.value,
    required this.onChanged,
    this.secure = false,
    this.keyboardType = TextInputType.text,
    this.textCapitalization = TextCapitalization.none,
    this.variant = InputVariant.preenchido,
    this.inputFormatters,
  });

  final String label;
  final IconData icon;
  final String placeholder;
  final String value;
  final ValueChanged<String> onChanged;
  final bool secure;
  final TextInputType keyboardType;
  final TextCapitalization textCapitalization;
  final InputVariant variant;
  final List<TextInputFormatter>? inputFormatters;

  @override
  State<AppInput> createState() => _AppInputState();
}

class _AppInputState extends State<AppInput> {
  bool _revealed = false;
  late final _controller = TextEditingController(text: widget.value);

  bool get _contornado => widget.variant == InputVariant.contornado;

  @override
  void didUpdateWidget(covariant AppInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != _controller.text) {
      _controller.text = widget.value;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          widget.label,
          style: const TextStyle(
            fontSize: AppFontSize.sm,
            fontWeight: AppFontWeight.semibold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: AppSpacing.sm),
        Container(
          decoration: BoxDecoration(
            color: _contornado ? AppColors.surfaceCard : AppColors.inputBg,
            borderRadius: BorderRadius.circular(AppRadius.lg),
            border: _contornado ? Border.all(color: AppColors.border) : null,
          ),
          clipBehavior: Clip.antiAlias,
          child: Row(
            children: [
              Container(
                width: 48,
                height: 52,
                alignment: Alignment.center,
                color: _contornado ? AppColors.transparent : AppColors.iconBg,
                child: Icon(
                  widget.icon,
                  size: 20,
                  color: _contornado ? AppColors.textSecondary : AppColors.textPrimary,
                ),
              ),
              Expanded(
                child: TextField(
                  controller: _controller,
                  onChanged: widget.onChanged,
                  obscureText: widget.secure && !_revealed,
                  keyboardType: widget.keyboardType,
                  textCapitalization: widget.textCapitalization,
                  inputFormatters: widget.inputFormatters,
                  style: const TextStyle(fontSize: AppFontSize.md, color: AppColors.textPrimary),
                  decoration: InputDecoration(
                    hintText: widget.placeholder,
                    hintStyle: const TextStyle(color: AppColors.textSecondary),
                    isDense: true,
                    contentPadding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                    border: InputBorder.none,
                  ),
                ),
              ),
              if (widget.secure)
                IconButton(
                  onPressed: () => setState(() => _revealed = !_revealed),
                  icon: Icon(
                    _revealed ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                    size: 20,
                    color: AppColors.textSecondary,
                  ),
                  tooltip: _revealed ? 'Ocultar senha' : 'Mostrar senha',
                ),
            ],
          ),
        ),
      ],
    );
  }
}
