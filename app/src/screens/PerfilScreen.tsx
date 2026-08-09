import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Avatar, BrandBadge, Button, GrupoResumoCard, OpcaoItem } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getUsuario, sair, type Usuario } from '@services/usuarioService';
import { getMeusGrupos, type Grupo } from '@services/gruposService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { AppTabScreenProps, RootStackParamList } from '@navigation/types';

const VERSAO_APP = 'v1.0.0';

/** Perfil (RF-090 a RF-094). */
export default function PerfilScreen({ navigation }: AppTabScreenProps<'Perfil'>) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [saindo, setSaindo] = useState(false);

  const carregar = useCallback(async () => {
    const usuarioAtual = await getUsuario();
    const meusGrupos = await getMeusGrupos(usuarioAtual.id);
    setUsuario(usuarioAtual);
    setGrupos(meusGrupos);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Ao voltar de Editar Perfil, os dados exibidos aqui podem ter mudado.
  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  function confirmarSaida() {
    Alert.alert('Sair da conta', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: executarSaida },
    ]);
  }

  async function executarSaida() {
    setSaindo(true);
    try {
      await sair();
      // `reset` na pilha raiz: sem histórico, não dá para "voltar" ao app logado.
      const raiz = navigation.getParent<StackNavigationProp<RootStackParamList>>();
      (raiz ?? navigation).reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (error) {
      Alert.alert('Não foi possível sair', (error as Error).message);
      setSaindo(false);
    }
  }

  if (carregando || !usuario) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accentOlive}
            colors={[colors.accentOlive]}
          />
        }
      >
        <View style={styles.topBar}>
          <BrandBadge />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Configurações"
            // RF-073: a tela vive na pilha da aba irmã Início.
            onPress={() => navigation.navigate('Inicio', { screen: 'Preferencias' })}
          >
            <Ionicons name="settings-outline" size={26} color={colors.accentOlive} />
          </TouchableOpacity>
        </View>

        <Text style={styles.pageTitle}>Perfil</Text>

        {/* Dados pessoais (RF-090) */}
        <View style={styles.identityCard}>
          <View>
            <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} size={130} />
            <TouchableOpacity
              style={styles.cameraButton}
              accessibilityRole="button"
              accessibilityLabel="Alterar foto"
              // RF-090: a tela vive na pilha da aba irmã Início.
              onPress={() => navigation.navigate('Inicio', { screen: 'EditarPerfil' })}
            >
              <Ionicons name="camera-outline" size={18} color={colors.accentOlive} />
            </TouchableOpacity>
          </View>
          <Text style={styles.nome}>{usuario.nome}</Text>
          <Text style={styles.email}>{usuario.email}</Text>
          <View style={styles.editarWrapper}>
            <Button
              label="Editar Perfil"
              variant="secondary"
              onPress={() => navigation.navigate('Inicio', { screen: 'EditarPerfil' })}
            />
          </View>
        </View>

        {/* Meus Grupos — lista horizontal, pois pode haver mais de um (RF-091/RF-032) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Meus Grupos</Text>
          <View style={styles.contador}>
            <Text style={styles.contadorText}>{grupos.length}</Text>
          </View>
        </View>

        {grupos.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gruposRow}
          >
            {grupos.map((grupo) => (
              <GrupoResumoCard
                key={grupo.id}
                grupo={grupo}
                // RF-031: a tela vive na pilha da aba irmã Início (RF-004).
                onPress={() =>
                  navigation.navigate('Inicio', { screen: 'GrupoDetalhe', params: { grupoId: grupo.id } })
                }
              />
            ))}
          </ScrollView>
        ) : (
          <View style={styles.vazio}>
            <Text style={styles.vazioText}>
              Você ainda não participa de nenhum grupo. Explore os pequenos grupos no atalho da
              tela Início.
            </Text>
          </View>
        )}

        {/* Minha Conta (RF-092, RF-093) */}
        <Text style={styles.sectionTitleSolo}>Minha Conta</Text>
        <View style={styles.listCard}>
          <OpcaoItem
            label="Comprovantes de Dízimo"
            icon="receipt-outline"
            // RF-092: atalho para o Histórico, que vive na aba irmã Dízimos.
            onPress={() => navigation.navigate('Dizimos', { screen: 'Historico' })}
          />
          <OpcaoItem
            label="Meus Eventos Confirmados"
            icon="calendar-outline"
            // RF-024: a tela vive na pilha da aba Início.
            onPress={() => navigation.navigate('Inicio', { screen: 'MeusEventos' })}
          />
          <OpcaoItem
            label="Minha Escalação"
            icon="hand-left-outline"
            // RF-106: a tela vive na pilha da aba irmã Servir.
            onPress={() => navigation.navigate('Servir', { screen: 'Escalacao' })}
          />
          <OpcaoItem
            label="Notificações"
            icon="notifications-outline"
            // RF-073: a tela vive na pilha da aba irmã Início.
            onPress={() => navigation.navigate('Inicio', { screen: 'Preferencias' })}
          />
          <OpcaoItem
            label="Privacidade e Segurança"
            icon="lock-closed-outline"
            ultimo
            // Reaproveita a Política de Privacidade — não há um conteúdo
            // de segurança separado especificado (RF-093).
            onPress={() => navigation.navigate('Inicio', { screen: 'PoliticaPrivacidade' })}
          />
        </View>

        {/* Sobre (RF-093) */}
        <Text style={styles.sectionTitleSolo}>Sobre</Text>
        <View style={styles.listCard}>
          <OpcaoItem
            label="Sobre o App"
            icon="information-circle-outline"
            valor={VERSAO_APP}
            onPress={() => navigation.navigate('Inicio', { screen: 'SobreApp' })}
          />
          <OpcaoItem
            label="Termos de Uso"
            icon="document-text-outline"
            onPress={() => navigation.navigate('Inicio', { screen: 'TermosUso' })}
          />
          <OpcaoItem
            label="Política de Privacidade"
            icon="shield-checkmark-outline"
            ultimo
            onPress={() => navigation.navigate('Inicio', { screen: 'PoliticaPrivacidade' })}
          />
        </View>

        {/* Sair da conta (RF-094) */}
        <View style={styles.sairWrapper}>
          <Button
            label="Sair da Conta"
            variant="destrutivo"
            icon="log-out-outline"
            iconPosition="esquerda"
            loading={saindo}
            onPress={confirmarSaida}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  centro: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
  },
  pageTitle: {
    marginTop: spacing.lg,
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  identityCard: {
    marginTop: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cameraButton: {
    position: 'absolute',
    right: -4,
    bottom: 4,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  nome: {
    marginTop: spacing.md,
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  email: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  editarWrapper: {
    marginTop: spacing.lg,
    alignSelf: 'stretch',
    paddingHorizontal: spacing['3xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sectionTitleSolo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
  contador: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.white,
  },
  gruposRow: {
    gap: spacing.lg,
    paddingRight: spacing.xl,
  },
  vazio: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  vazioText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  listCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  sairWrapper: {
    marginTop: spacing['2xl'],
  },
});
