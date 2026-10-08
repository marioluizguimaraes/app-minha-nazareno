import '../core/network/api_client.dart';

/// Espelha a interface Campanha de app/src/services/campanhasService.ts.
class Campanha {
  const Campanha({
    required this.id,
    required this.nome,
    required this.descricao,
    required this.imagemUrl,
    required this.valorArrecadado,
    required this.valorMeta,
    required this.dataEncerramento,
    required this.textoMotivacional,
  });

  final String id;
  final String nome;
  final String descricao;
  final String? imagemUrl;

  /// Número puro — a formatação de moeda é responsabilidade da tela.
  final double valorArrecadado;
  final double valorMeta;

  /// ISO 8601.
  final String dataEncerramento;
  final String textoMotivacional;
}

/// TODO: portar os métodos de app/src/services/campanhasService.ts
class CampanhasService {
  CampanhasService(this._apiClient);

  final ApiClient _apiClient;
}
