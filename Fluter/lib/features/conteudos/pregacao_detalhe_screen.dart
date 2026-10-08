import 'package:flutter/material.dart';

/// TODO: portar de app/src/screens/PregacaoDetalheScreen.tsx
class PregacaoDetalheScreen extends StatelessWidget {
  const PregacaoDetalheScreen({super.key, required this.pregacaoId});

  final String pregacaoId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('PregacaoDetalheScreen ($pregacaoId)')),
    );
  }
}
