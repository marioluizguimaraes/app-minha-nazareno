import 'package:flutter/material.dart';

import '../constants/colors.dart';

/// Tema global do app, construído sobre os tokens de AppColors/AppSpacing.
class AppTheme {
  AppTheme._();

  static ThemeData get light => ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: AppColors.bgPrimary,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.accentOlive,
          primary: AppColors.accentOlive,
          surface: AppColors.surfaceCard,
        ),
        textTheme: const TextTheme().apply(
          bodyColor: AppColors.textPrimary,
          displayColor: AppColors.textPrimary,
        ),
        dividerColor: AppColors.divider,
        appBarTheme: const AppBarTheme(
          backgroundColor: AppColors.bgPrimary,
          foregroundColor: AppColors.textPrimary,
          elevation: 0,
        ),
      );
}
