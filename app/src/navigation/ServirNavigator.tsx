import { createStackNavigator } from '@react-navigation/stack';
import MinisteriosScreen from '@screens/MinisteriosScreen';
import MinisterioDetalheScreen from '@screens/MinisterioDetalheScreen';
import EscalacaoScreen from '@screens/EscalacaoScreen';
import type { ServirStackParamList } from './types';

const Stack = createStackNavigator<ServirStackParamList>();

/**
 * Aba Servir: Listagem de Ministérios → Detalhe do Ministério, e o atalho
 * central para Minha Escalação (Fase 5). Cada tela desenha seu próprio
 * cabeçalho, por isso o header nativo fica desligado.
 */
export function ServirNavigator() {
  return (
    <Stack.Navigator initialRouteName="MinisteriosLista" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MinisteriosLista" component={MinisteriosScreen} />
      <Stack.Screen name="MinisterioDetalhe" component={MinisterioDetalheScreen} />
      <Stack.Screen name="Escalacao" component={EscalacaoScreen} />
    </Stack.Navigator>
  );
}
