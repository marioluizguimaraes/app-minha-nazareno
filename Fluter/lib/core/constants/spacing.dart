import 'package:flutter/material.dart';

/// Escala de espaçamento consistente. Use para padding, margin, gaps etc.
/// Espelha app/src/constants/spacing.ts.
class AppSpacing {
  AppSpacing._();

  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const xl = 24.0;
  static const xxl = 32.0;
  static const xxxl = 48.0;
  static const xxxxl = 64.0;
}

/// Raios de borda. Espelha app/src/constants/spacing.ts (radius).
class AppRadius {
  AppRadius._();

  static const sm = 4.0;
  static const md = 8.0;
  static const lg = 12.0;
  static const xl = 16.0;
  static const full = 9999.0;
}

/// Tamanhos de fonte. Espelha app/src/constants/spacing.ts (fontSize).
class AppFontSize {
  AppFontSize._();

  static const xs = 12.0;
  static const sm = 14.0;
  static const md = 16.0;
  static const lg = 18.0;
  static const xl = 20.0;
  static const xxl = 24.0;
  static const xxxl = 32.0;
  static const xxxxl = 40.0;
}

/// Pesos de fonte. Espelha app/src/constants/spacing.ts (fontWeight).
class AppFontWeight {
  AppFontWeight._();

  static const light = FontWeightValue.w300;
  static const normal = FontWeightValue.w400;
  static const medium = FontWeightValue.w600;
  static const semibold = FontWeightValue.w700;
  static const bold = FontWeightValue.w800;
}

// Reexporta FontWeight do Material para uso direto sem import duplicado.
typedef FontWeightValue = FontWeight;

/// Alturas de linha relativas. Espelha app/src/constants/spacing.ts (lineHeight).
class AppLineHeight {
  AppLineHeight._();

  static const tight = 1.2;
  static const normal = 1.5;
  static const relaxed = 1.75;
  static const loose = 2.0;
}
