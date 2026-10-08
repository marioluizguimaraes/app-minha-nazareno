import '../core/network/api_client.dart';

/// Espelha TipoContribuicao de app/src/services/contribuicoesService.ts.
enum TipoContribuicao { dizimo, oferta, campanha, missoes }

/// TODO: portar os métodos de app/src/services/contribuicoesService.ts
class ContribuicoesService {
  ContribuicoesService(this._apiClient);

  final ApiClient _apiClient;
}
