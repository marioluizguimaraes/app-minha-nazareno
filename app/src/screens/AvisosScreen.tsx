import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AvisoDestaqueCard,
  AvisoListaCard,
  BackButton,
  BrandBadge,
  CATEGORIAS_AVISO,
  Chip,
} from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getAvisosOrdenados, type Aviso, type CategoriaAviso } from '@services/avisosService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { InicioScreenProps } from '@navigation/types';

type ChaveFiltro = 'todos' | 'urgente' | CategoriaAviso;

const FILTROS: { chave: ChaveFiltro; label: string }[] = [
  { chave: 'todos', label: 'Todos' },
  { chave: 'campanhas', label: CATEGORIAS_AVISO.campanhas.plural },
  { chave: 'institucional', label: CATEGORIAS_AVISO.institucional.plural },
  { chave: 'urgente', label: 'Urgente' },
];

/** Listagem de Avisos (RF-070). */
export default function AvisosScreen({ navigation }: InicioScreenProps<'AvisosLista'>) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [filtro, setFiltro] = useState<ChaveFiltro>('todos');
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const lista = await getAvisosOrdenados();
    setAvisos(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const abrir = (id: string) => navigation.navigate('AvisoDetalhe', { avisoId: id });

  // O card de destaque só faz sentido na visão geral — com um filtro
  // específico ativo, a lista já mostra exatamente o que foi pedido.
  const destaque = filtro === 'todos' ? avisos[0] : undefined;

  const listados = useMemo(() => {
    const resto = destaque ? avisos.slice(1) : avisos;
    if (filtro === 'todos') return resto;
    if (filtro === 'urgente') return resto.filter((aviso) => aviso.urgente);
    return resto.filter((aviso) => aviso.categoria === filtro);
  }, [avisos, filtro, destaque]);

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
            <Text style={styles.pageTitle}>Avisos</Text>
            <Text style={styles.pageSubtitle}>Fique por dentro do que está acontecendo</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosRow}
        >
          {FILTROS.map((item) => (
            <Chip
              key={item.chave}
              label={item.label}
              ativo={filtro === item.chave}
              onPress={() => setFiltro(item.chave)}
            />
          ))}
        </ScrollView>

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : (
          <>
            {destaque && (
              <View style={styles.destaqueWrapper}>
                <AvisoDestaqueCard aviso={destaque} onPress={() => abrir(destaque.id)} />
              </View>
            )}

            {listados.length === 0 ? (
              <View style={styles.vazio}>
                <Ionicons name="notifications-outline" size={32} color={colors.textSecondary} />
                <Text style={styles.vazioText}>Nenhum aviso neste filtro.</Text>
              </View>
            ) : (
              <View style={styles.lista}>
                {listados.map((aviso) => (
                  <AvisoListaCard key={aviso.id} aviso={aviso} onPress={() => abrir(aviso.id)} />
                ))}
              </View>
            )}
          </>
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
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  filtrosRow: {
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingRight: spacing.xl,
  },
  carregando: {
    marginTop: spacing['2xl'],
  },
  destaqueWrapper: {
    marginBottom: spacing.xl,
  },
  lista: {
    gap: spacing.lg,
  },
  vazio: {
    alignItems: 'center',
    gap: spacing.lg,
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
