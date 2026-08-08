import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import PerfilScreen from '@screens/PerfilScreen';
import { EmBreveScreen } from '@screens/EmBreveScreen';
import { DizimosNavigator } from './DizimosNavigator';
import { InicioNavigator } from './InicioNavigator';
import { ConteudosNavigator } from './ConteudosNavigator';
import { colors, fontSize } from '@constants/index';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

/** Ícone por aba, nas variações preenchida (ativa) e outline (inativa). */
const ICONES: Record<
  keyof AppTabParamList,
  [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]
> = {
  Inicio: ['home', 'home-outline'],
  Conectar: ['people', 'people-outline'],
  Conteudos: ['play-circle', 'play-circle-outline'],
  Dizimos: ['heart', 'heart-outline'],
  Perfil: ['person', 'person-outline'],
};

const ConectarScreen = () => <EmBreveScreen titulo="Conectar" fase="Fase 4" />;

/** Bottom Tab Bar — 5 abas fixas (RF-007, seção 2.1). */
export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accentOlive,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surfaceCard,
          borderTopColor: colors.divider,
        },
        tabBarLabelStyle: { fontSize: fontSize.xs },
        tabBarIcon: ({ focused, color, size }) => {
          const [ativo, inativo] = ICONES[route.name];
          return <Ionicons name={focused ? ativo : inativo} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={InicioNavigator} options={{ title: 'Início' }} />
      <Tab.Screen name="Conectar" component={ConectarScreen} />
      <Tab.Screen
        name="Conteudos"
        component={ConteudosNavigator}
        options={{ title: 'Conteúdos' }}
      />
      <Tab.Screen name="Dizimos" component={DizimosNavigator} options={{ title: 'Dízimos' }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}
