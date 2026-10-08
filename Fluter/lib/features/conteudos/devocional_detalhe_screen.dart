import 'package:flutter/material.dart';

/// TODO: portar de app/src/screens/DevocionalDetalheScreen.tsx
class DevocionalDetalheScreen extends StatelessWidget {
  const DevocionalDetalheScreen({super.key, required this.devocionalId});

  final String devocionalId;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('DevocionalDetalheScreen ($devocionalId)')),
    );
  }
}
