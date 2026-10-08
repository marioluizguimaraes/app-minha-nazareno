import 'package:flutter/material.dart';

/// TODO: portar de app/src/screens/MinisterioDetalheScreen.tsx
class MinisterioDetalheScreen extends StatelessWidget {
  const MinisterioDetalheScreen({super.key, required this.ministerioId});

  final String ministerioId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('MinisterioDetalheScreen ($ministerioId)')),
    );
  }
}
