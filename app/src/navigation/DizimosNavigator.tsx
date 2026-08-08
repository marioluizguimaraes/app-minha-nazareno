import { createStackNavigator } from '@react-navigation/stack';
import DizimosScreen from '@screens/DizimosScreen';
import SelecionarCampanhaScreen from '@screens/SelecionarCampanhaScreen';
import ValorContribuicaoScreen from '@screens/ValorContribuicaoScreen';
import PagamentoPixScreen from '@screens/PagamentoPixScreen';
import ConfirmacaoPagamentoScreen from '@screens/ConfirmacaoPagamentoScreen';
import HistoricoContribuicoesScreen from '@screens/HistoricoContribuicoesScreen';
import { ContribuicaoProvider } from '@contexts/ContribuicaoContext';
import type { DizimosStackParamList } from './types';

const Stack = createStackNavigator<DizimosStackParamList>();

/**
 * Fluxo de Dízimos e Ofertas (Fase 5).
 *
 * Dois caminhos partem da mesma tela inicial:
 *   Dízimo/Oferta/Missões → Pix → Confirmação
 *   Campanha → Selecionar Campanha → Valor → Pix → Confirmação
 *
 * O Provider envolve a pilha inteira para que o estado sobreviva ao
 * voltar/avançar entre as telas.
 */
export function DizimosNavigator() {
  return (
    <ContribuicaoProvider>
      <Stack.Navigator initialRouteName="DizimosSelecao" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="DizimosSelecao" component={DizimosScreen} />
        <Stack.Screen name="SelecionarCampanha" component={SelecionarCampanhaScreen} />
        <Stack.Screen name="ValorContribuicao" component={ValorContribuicaoScreen} />
        <Stack.Screen name="PagamentoPix" component={PagamentoPixScreen} />
        <Stack.Screen
          name="ConfirmacaoPagamento"
          component={ConfirmacaoPagamentoScreen}
          // Pagamento concluído: não se volta por gesto para a tela de Pix.
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen name="Historico" component={HistoricoContribuicoesScreen} />
      </Stack.Navigator>
    </ContribuicaoProvider>
  );
}
