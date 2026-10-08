import 'package:flutter/material.dart';

import '../core/constants/colors.dart';

/// Interruptor on/off do Design System — usado nas Preferências de
/// Notificação (RF-073). Envolve o `Switch` nativo apenas para centralizar
/// as cores do tema num único lugar, em vez de repeti-las em cada tela.
/// Espelha app/src/components/Toggle.tsx.
class AppToggle extends StatelessWidget {
  const AppToggle({super.key, required this.value, required this.onChanged, this.disabled = false});

  final bool value;
  final ValueChanged<bool> onChanged;
  final bool disabled;

  @override
  Widget build(BuildContext context) {
    return Switch(
      value: value,
      onChanged: disabled ? null : onChanged,
      activeThumbColor: AppColors.white,
      activeTrackColor: AppColors.accentOlive,
      inactiveTrackColor: AppColors.stepInactive,
    );
  }
}
