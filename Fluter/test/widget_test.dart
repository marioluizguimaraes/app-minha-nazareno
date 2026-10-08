// Smoke test: garante que o app sobe e cai na tela de Login (rota inicial).

import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:app_minha_nazareno/main.dart';

void main() {
  testWidgets('App inicia na tela de Login', (WidgetTester tester) async {
    await tester.pumpWidget(
      const ProviderScope(child: MinhaNazarenoApp()),
    );
    await tester.pumpAndSettle();

    expect(find.text('Bem-vindo de volta!'), findsOneWidget);
  });
}
