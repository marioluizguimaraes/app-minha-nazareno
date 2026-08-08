import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '@screens/LoginScreen';
import CadastroDadosScreen from '@screens/CadastroDadosScreen';
import VerificacaoTelefoneScreen from '@screens/VerificacaoTelefoneScreen';
import BiometriaScreen from '@screens/BiometriaScreen';
import BoasVindasScreen from '@screens/BoasVindasScreen';
import { AppTabs } from './AppTabs';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

/**
 * Pilha raiz: Login → Cadastro (3 etapas) → Boas-vindas → App (abas).
 * Cada tela desenha seu próprio cabeçalho sobre o fundo decorativo,
 * por isso o header nativo fica desligado.
 */
export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="CadastroDados" component={CadastroDadosScreen} />
      <Stack.Screen name="VerificacaoTelefone" component={VerificacaoTelefoneScreen} />
      <Stack.Screen name="Biometria" component={BiometriaScreen} />
      <Stack.Screen
        name="BoasVindas"
        component={BoasVindasScreen}
        // Conclusão do cadastro: não deve ser possível "voltar" por gesto.
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="App"
        component={AppTabs}
        // Já autenticado: não se volta para o fluxo de login por gesto.
        options={{ gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}
