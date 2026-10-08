import 'package:dio/dio.dart';

import '../env/env.dart';
import '../storage/secure_storage.dart';

/// Cliente HTTP único do app. Espelha app/src/services/api.ts (axios):
/// baseURL + versão, timeout, interceptor de Bearer token e logout em 401.
class ApiClient {
  ApiClient(this._secureStorage)
      : dio = Dio(
          BaseOptions(
            baseUrl: '${Env.apiBaseUrl}/${Env.apiVersion}',
            connectTimeout: const Duration(seconds: 15),
            headers: {'Content-Type': 'application/json'},
          ),
        ) {
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _secureStorage.getAuthToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401) {
            await _secureStorage.clearAuthToken();
          }
          handler.next(error);
        },
      ),
    );
  }

  final Dio dio;
  final SecureStorage _secureStorage;
}
