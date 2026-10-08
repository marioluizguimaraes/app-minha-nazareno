import 'package:flutter/material.dart';

/// Tokens de cor do Design System — seção 3.1 do documento de requisitos.
///
/// Os valores foram amostrados diretamente dos protótipos em
/// docs/telas-prototipação/, e não estimados. Nenhuma tela deve usar uma
/// cor literal: sempre referenciar um token daqui (espelha app/src/constants/colors.ts).
class AppColors {
  AppColors._();

  // Superfícies
  static const bgPrimary = Color(0xFFFBF8F4);
  static const surfaceCard = Color(0xFFFFFFFF);
  static const inputBg = Color(0xFFFAF8F6);
  static const iconBg = Color(0xFFF8EDDE);

  // Texto
  static const textPrimary = Color(0xFF111111);
  static const textSecondary = Color(0xFF626773);
  static const textOnDark = Color(0xFFFFFFFF);

  // Acentos
  static const accentOlive = Color(0xFF444512);
  static const accentDark = Color(0xFF061120);
  static const accentGold = Color(0xFFE3BD76);
  static const accentNotification = Color(0xFF9B2C2C);

  // Estruturais
  static const border = Color(0xFFE0D8CC);
  static const stepInactive = Color(0xFFE2E0E0);
  static const divider = Color(0xFFEFEBE4);

  // Espaço reservado de imagem (quando o dado ainda não tem imagemUrl)
  static const imagemFallbackBg = Color(0xFFE5E2DC);

  // Badges de categoria de evento (amostrados do protótipo da Agenda)
  static const categoriaCultoBg = Color(0xFFEDEDDF);
  static const categoriaCultoText = Color(0xFF2D3202);
  static const categoriaJovensBg = Color(0xFFF9E9D7);
  static const categoriaJovensText = Color(0xFFB84D01);
  static const categoriaGruposBg = Color(0xFFE5EAF2);
  static const categoriaGruposText = Color(0xFF36639C);
  static const categoriaEspecialBg = Color(0xFFEAE6EE);
  static const categoriaEspecialText = Color(0xFF5D4D8B);

  // Utilitários
  static const white = Color(0xFFFFFFFF);
  static const overlay = Color(0x80000000);
  static const transparent = Colors.transparent;
}
