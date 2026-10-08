import 'package:flutter/material.dart';

/// TODO: portar de app/src/screens/SerieDetalheScreen.tsx
class SerieDetalheScreen extends StatelessWidget {
  const SerieDetalheScreen({super.key, required this.serieId});

  final String serieId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('SerieDetalheScreen ($serieId)')),
    );
  }
}
