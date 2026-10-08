import 'package:flutter_dotenv/flutter_dotenv.dart';

/// Variáveis de ambiente carregadas de `.env` (ver .env.example).
/// Espelha o uso de `process.env.EXPO_PUBLIC_*` em app/src/services/api.ts.
///
/// Chame [Env.load] uma vez em `main()`, antes de `runApp`.
class Env {
  Env._();

  static Future<void> load() => dotenv.load(fileName: '.env');

  static String get apiBaseUrl => dotenv.get('API_BASE_URL');

  static String get apiVersion => dotenv.get('API_VERSION', fallback: 'v1');
}
