import 'package:flutter/material.dart';

import '../core/constants/colors.dart';
import '../core/constants/spacing.dart';

/// Variantes do botão pill do Design System (seção 3.4).
/// `primary` = fundo verde-oliva; `secondary` = borda, fundo transparente;
/// `destrutivo` = borda e texto em vermelho/bordô (ex: sair da conta).
enum ButtonVariant { primary, secondary, destrutivo }

/// Lado do ícone. Botões de avanço usam `direita`; ações, `esquerda`.
enum IconPosition { esquerda, direita }

/// Espelha app/src/components/Button.tsx.
class AppButton extends StatelessWidget {
  const AppButton({
    super.key,
    required this.label,
    this.onPressed,
    this.variant = ButtonVariant.primary,
    this.icon,
    this.iconPosition = IconPosition.direita,
    this.disabled = false,
    this.loading = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final ButtonVariant variant;
  final IconData? icon;
  final IconPosition iconPosition;
  final bool disabled;
  final bool loading;

  Color get _contentColor => switch (variant) {
        ButtonVariant.primary => AppColors.textOnDark,
        ButtonVariant.secondary => AppColors.accentOlive,
        ButtonVariant.destrutivo => AppColors.accentNotification,
      };

  bool get _isInactive => disabled || loading;

  BoxDecoration get _decoration {
    switch (variant) {
      case ButtonVariant.primary:
        return BoxDecoration(
          color: AppColors.accentOlive,
          borderRadius: BorderRadius.circular(AppRadius.full),
          boxShadow: [
            BoxShadow(
              color: AppColors.accentOlive.withValues(alpha: 0.35),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        );
      case ButtonVariant.secondary:
        return BoxDecoration(
          borderRadius: BorderRadius.circular(AppRadius.full),
          border: Border.all(color: AppColors.accentOlive, width: 1.5),
        );
      case ButtonVariant.destrutivo:
        return BoxDecoration(
          borderRadius: BorderRadius.circular(AppRadius.full),
          border: Border.all(color: AppColors.accentNotification, width: 1.5),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final glifo = icon != null ? Icon(icon, size: 20, color: _contentColor) : null;

    return Opacity(
      opacity: _isInactive ? 0.5 : 1,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.full),
          onTap: _isInactive ? null : onPressed,
          child: Container(
            height: 56,
            decoration: _decoration,
            alignment: Alignment.center,
            child: loading
                ? SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2, color: _contentColor),
                  )
                : Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (iconPosition == IconPosition.esquerda && glifo != null) ...[
                        glifo,
                        const SizedBox(width: AppSpacing.md),
                      ],
                      Text(
                        label,
                        style: TextStyle(
                          fontSize: AppFontSize.md,
                          fontWeight: AppFontWeight.semibold,
                          letterSpacing: 0.3,
                          color: _contentColor,
                        ),
                      ),
                      if (iconPosition == IconPosition.direita && glifo != null) ...[
                        const SizedBox(width: AppSpacing.md),
                        glifo,
                      ],
                    ],
                  ),
          ),
        ),
      ),
    );
  }
}
