import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Armazenamento seguro de credenciais. Espelha app/src/utils/secureStorage.ts
/// (que envolve expo-secure-store).
class SecureStorage {
  SecureStorage(this._storage);

  final FlutterSecureStorage _storage;

  static const _authTokenKey = 'auth_token';

  Future<String?> getAuthToken() => _storage.read(key: _authTokenKey);

  Future<void> setAuthToken(String token) =>
      _storage.write(key: _authTokenKey, value: token);

  Future<void> clearAuthToken() => _storage.delete(key: _authTokenKey);
}
