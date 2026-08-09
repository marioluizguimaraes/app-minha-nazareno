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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandBadge, MinisterioListaCard } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getMinisterios, type Ministerio } from '@services/ministeriosService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ServirScreenProps } from '@navigation/types';

/** Listagem de Ministérios (RF-100, RF-101, RF-102). */
export default function MinisteriosScreen({ navigation }: ServirScreenProps<'MinisteriosLista'>) {
  const [ministerios, setMinisterios] = useState<Ministerio[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const lista = await getMinisterios();
    setMinisterios(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const meusMinisterios = useMemo(
    () => ministerios.filter((ministerio) => ministerio.souVoluntario),
    [ministerios],
  );

  const listados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return ministerios.filter(
      (ministerio) => !termo || ministerio.nome.toLowerCase().includes(termo),
    );
  }, [ministerios, busca]);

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
        <View style={styles.topo}>
          <BrandBadge />
          <TouchableOpacity
            style={styles.iconBotao}
            accessibilityRole="button"
            accessibilityLabel="Minha Escalação"
            onPress={() => navigation.navigate('Escalacao')}
          >
            <Ionicons name="calendar-outline" size={22} color={colors.accentOlive} />
          </TouchableOpacity>
        </View>

        <Text style={styles.pageTitle}>Servir</Text>
        <Text style={styles.pageSubtitle}>Use seus dons para edificar a igreja</Text>

        <View style={styles.buscaInput}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Buscar ministério"
            placeholderTextColor={colors.textSecondary}
            value={busca}
            onChangeText={setBusca}
          />
        </View>

        {!carregando && (
          <TouchableOpacity
            style={styles.resumoCard}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Escalacao')}
          >
            <View style={styles.resumoTextos}>
              <Text style={styles.resumoLabel}>VOCÊ SERVE EM</Text>
              <Text style={styles.resumoValor}>
                {meusMinisterios.length}{' '}
                {meusMinisterios.length === 1 ? 'ministério' : 'ministérios'}
              </Text>
              <View style={styles.resumoLinkRow}>
                <Text style={styles.resumoLink}>Veja sua escalação completa</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.accentGold} />
              </View>
            </View>
            <Ionicons name="heart-circle-outline" size={48} color={colors.accentGold} />
          </TouchableOpacity>
        )}

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : listados.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="hand-left-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>Nenhum ministério encontrado.</Text>
          </View>
        ) : (
          <View style={styles.lista}>
            {listados.map((ministerio) => (
              <MinisterioListaCard
                key={ministerio.id}
                ministerio={ministerio}
                onPress={() =>
                  navigation.navigate('MinisterioDetalhe', { ministerioId: ministerio.id })
                }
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
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    marginTop: spacing.lg,
    fontSize: fontSize['4xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pageSubtitle: {
    marginTop: spacing.xs,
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
  resumoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  resumoTextos: {
    flex: 1,
    gap: spacing.sm,
  },
  resumoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  resumoValor: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.white,
  },
  resumoLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  resumoLink: {
    fontSize: fontSize.sm,
    color: colors.accentGold,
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
