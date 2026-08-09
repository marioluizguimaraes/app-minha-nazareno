import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackButton, BrandBadge, GrupoListaCard } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getGrupos, type Grupo } from '@services/gruposService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { GruposScreenProps } from '@navigation/types';

/** Listagem de Pequenos Grupos (RF-030). */
export default function GruposScreen({ navigation }: GruposScreenProps<'GruposLista'>) {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const lista = await getGrupos();
    setGrupos(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const listados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return grupos.filter(
      (grupo) =>
        !termo ||
        grupo.nome.toLowerCase().includes(termo) ||
        grupo.bairro.toLowerCase().includes(termo),
    );
  }, [grupos, busca]);

  function pedirAjuda() {
    Alert.alert(
      'Fale com a liderança',
      'Esta funcionalidade será construída em uma fase futura. Por enquanto, procure a liderança pessoalmente ou pelos canais de contato da igreja.',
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
        <BrandBadge />

        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerTexts}>
            <Text style={styles.pageTitle}>Pequenos Grupos</Text>
            <Text style={styles.pageSubtitle}>Encontre uma célula perto de você</Text>
          </View>
        </View>

        <View style={styles.buscaInput}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Buscar por bairro ou nome do grupo"
            placeholderTextColor={colors.textSecondary}
            value={busca}
            onChangeText={setBusca}
          />
        </View>

        <View style={styles.ajudaCard}>
          <Text style={styles.ajudaLabel}>AINDA NÃO TEM UM GRUPO?</Text>
          <Text style={styles.ajudaTitulo}>
            Fale com a liderança e encontraremos o ideal para você
          </Text>
          <TouchableOpacity style={styles.ajudaBotao} onPress={pedirAjuda}>
            <Text style={styles.ajudaBotaoLabel}>Pedir Ajuda</Text>
          </TouchableOpacity>
        </View>

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : listados.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="people-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>Nenhum grupo encontrado.</Text>
          </View>
        ) : (
          <View style={styles.lista}>
            {listados.map((grupo) => (
              <GrupoListaCard
                key={grupo.id}
                grupo={grupo}
                onPress={() => navigation.navigate('GrupoDetalhe', { grupoId: grupo.id })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  headerTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  pageTitle: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pageSubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  buscaInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: 52,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  ajudaCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  ajudaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  ajudaTitulo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.white,
  },
  ajudaBotao: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.white,
  },
  ajudaBotaoLabel: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  carregando: {
    marginTop: spacing['2xl'],
  },
  lista: {
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  vazio: {
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing['2xl'],
  },
  vazioText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
