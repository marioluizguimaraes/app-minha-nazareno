import { createStackNavigator } from '@react-navigation/stack';
import EstudosScreen from '@screens/EstudosScreen';
import DevocionalDetalheScreen from '@screens/DevocionalDetalheScreen';
import SerieDetalheScreen from '@screens/SerieDetalheScreen';
import PregacaoDetalheScreen from '@screens/PregacaoDetalheScreen';
import type { ConteudosStackParamList } from './types';

const Stack = createStackNavigator<ConteudosStackParamList>();

/**
 * Aba Conteúdos — Estudos Bíblicos (Fase 7).
 * Só os detalhes são rotas: as 4 abas internas são estado da tela de listagem.
 */
export function ConteudosNavigator() {
  return (
    <Stack.Navigator initialRouteName="EstudosLista" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EstudosLista" component={EstudosScreen} />
      <Stack.Screen name="DevocionalDetalhe" component={DevocionalDetalheScreen} />
      <Stack.Screen name="SerieDetalhe" component={SerieDetalheScreen} />
      <Stack.Screen name="PregacaoDetalhe" component={PregacaoDetalheScreen} />
    </Stack.Navigator>
  );
}
