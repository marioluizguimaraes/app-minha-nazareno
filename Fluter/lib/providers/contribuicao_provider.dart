import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../services/campanhas_service.dart';
import '../services/contribuicoes_service.dart';

/// Espelha EstadoContribuicao de app/src/contexts/ContribuicaoContext.tsx.
class ContribuicaoState {
  const ContribuicaoState({
    this.tipo = TipoContribuicao.dizimo,
    this.campanha,
    this.valor = 0,
    this.recorrente = false,
    this.cobrancaId,
  });

  final TipoContribuicao tipo;
  final Campanha? campanha;
  final double valor;
  final bool recorrente;

  /// Id da cobrança Pix aberta, entre a tela de Pix e a de confirmação.
  final String? cobrancaId;

  ContribuicaoState copyWith({
    TipoContribuicao? tipo,
    Campanha? campanha,
    bool limparCampanha = false,
    double? valor,
    bool? recorrente,
    String? cobrancaId,
    bool limparCobrancaId = false,
  }) {
    return ContribuicaoState(
      tipo: tipo ?? this.tipo,
      campanha: limparCampanha ? null : (campanha ?? this.campanha),
      valor: valor ?? this.valor,
      recorrente: recorrente ?? this.recorrente,
      cobrancaId: limparCobrancaId ? null : (cobrancaId ?? this.cobrancaId),
    );
  }
}

/// Estado compartilhado do fluxo de contribuição (tipo, campanha, valor).
///
/// Espelha ContribuicaoContext/ContribuicaoProvider: dois caminhos partem da
/// mesma tela inicial (Dízimo/Oferta/Missões → Pix; Campanha → Selecionar
/// Campanha → Valor → Pix), e o estado precisa sobreviver a voltar/avançar
/// entre as telas da pilha de Dízimos.
class ContribuicaoNotifier extends StateNotifier<ContribuicaoState> {
  ContribuicaoNotifier() : super(const ContribuicaoState());

  void setTipo(TipoContribuicao tipo) {
    state = state.copyWith(
      tipo: tipo,
      // Trocar para um tipo que não é campanha descarta a campanha escolhida.
      limparCampanha: tipo != TipoContribuicao.campanha,
    );
  }

  void setCampanha(Campanha? campanha) {
    state = state.copyWith(campanha: campanha, limparCampanha: campanha == null);
  }

  void setValor(double valor) => state = state.copyWith(valor: valor);

  void setRecorrente(bool recorrente) => state = state.copyWith(recorrente: recorrente);

  void setCobrancaId(String? cobrancaId) {
    state = state.copyWith(cobrancaId: cobrancaId, limparCobrancaId: cobrancaId == null);
  }

  /// Zera o fluxo — chamado ao concluir ou cancelar uma contribuição.
  void limpar() => state = const ContribuicaoState();
}

final contribuicaoProvider =
    StateNotifierProvider.autoDispose<ContribuicaoNotifier, ContribuicaoState>(
  (ref) => ContribuicaoNotifier(),
);
