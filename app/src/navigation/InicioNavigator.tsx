import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '@screens/HomeScreen';
import AgendaScreen from '@screens/AgendaScreen';
import EventoDetalheScreen from '@screens/EventoDetalheScreen';
import MeusEventosScreen from '@screens/MeusEventosScreen';
import type { InicioStackParamList } from './types';

const Stack = createStackNavigator<InicioStackParamList>();

/**
 * Aba Início: Home → Agenda → Detalhe do Evento, mais Meus Eventos (Fase 3).
 * Cada tela desenha seu próprio cabeçalho, por isso o header nativo fica
 * desligado.
 */
export function InicioNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AgendaLista" component={AgendaScreen} />
      <Stack.Screen name="EventoDetalhe" component={EventoDetalheScreen} />
      <Stack.Screen name="MeusEventos" component={MeusEventosScreen} />
    </Stack.Navigator>
  );
}
