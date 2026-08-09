import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '@screens/HomeScreen';
import AgendaScreen from '@screens/AgendaScreen';
import EventoDetalheScreen from '@screens/EventoDetalheScreen';
import MeusEventosScreen from '@screens/MeusEventosScreen';
import AvisosScreen from '@screens/AvisosScreen';
import AvisoDetalheScreen from '@screens/AvisoDetalheScreen';
import GruposScreen from '@screens/GruposScreen';
import GrupoDetalheScreen from '@screens/GrupoDetalheScreen';
import NotificacoesScreen from '@screens/NotificacoesScreen';
import PreferenciasNotificacaoScreen from '@screens/PreferenciasNotificacaoScreen';
import EditarPerfilScreen from '@screens/EditarPerfilScreen';
import TermosUsoScreen from '@screens/TermosUsoScreen';
import PoliticaPrivacidadeScreen from '@screens/PoliticaPrivacidadeScreen';
import SobreAppScreen from '@screens/SobreAppScreen';
import type { InicioStackParamList } from './types';

const Stack = createStackNavigator<InicioStackParamList>();

/**
 * Aba Início: Home → Agenda → Detalhe do Evento, Meus Eventos (Fase 3),
 * Avisos → Detalhe do Aviso (Fase 9), Pequenos Grupos → Detalhe do Grupo
 * (Fase 4 — acessados exclusivamente pelo atalho da Home, RF-004), o sino
 * de Notificações → Preferências (Fase 10) e as telas institucionais do
 * Perfil (Editar Perfil, Termos, Privacidade, Sobre — Fase 11). Cada tela
 * desenha seu próprio cabeçalho, por isso o header nativo fica desligado.
 */
export function InicioNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AgendaLista" component={AgendaScreen} />
      <Stack.Screen name="EventoDetalhe" component={EventoDetalheScreen} />
      <Stack.Screen name="MeusEventos" component={MeusEventosScreen} />
      <Stack.Screen name="AvisosLista" component={AvisosScreen} />
      <Stack.Screen name="AvisoDetalhe" component={AvisoDetalheScreen} />
      <Stack.Screen name="GruposLista" component={GruposScreen} />
      <Stack.Screen name="GrupoDetalhe" component={GrupoDetalheScreen} />
      <Stack.Screen name="NotificacoesLista" component={NotificacoesScreen} />
      <Stack.Screen name="Preferencias" component={PreferenciasNotificacaoScreen} />
      <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />
      <Stack.Screen name="TermosUso" component={TermosUsoScreen} />
      <Stack.Screen name="PoliticaPrivacidade" component={PoliticaPrivacidadeScreen} />
      <Stack.Screen name="SobreApp" component={SobreAppScreen} />
    </Stack.Navigator>
  );
}
