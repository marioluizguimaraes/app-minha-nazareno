import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BackButton,
  BrandBadge,
  EstudosAbaDevocionais,
  EstudosAbaFavoritos,
  EstudosAbaPregacoes,
  EstudosAbaSeries,
  TabBarInterna,
  type FiltroSerie,
} from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getDevocionalDeHoje,
  getDevocionaisRecentes,
  getSeries,
  getSeriesEmDestaque,
  getPregacoes,
  getFavoritos,
  alternarFavorito,
  type Devocional,
  type ItemFavorito,
  type OrdenacaoPregacao,
  type Pregacao,
  type Serie,
  type TipoConteudo,
} from '@services/estudosService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ConteudosScreenProps } from '@navigation/types';

type Aba = 'devocionais' | 'series' | 'pregacoes' | 'favoritos';

const ABAS: { chave: Aba; label: string }[] = [
  { chave: 'devocionais', label: 'Devocionais' },
  { chave: 'series', label: 'Séries de Estudo' },
  { chave: 'pregacoes', label: 'Pregações' },
  { chave: 'favoritos', label: 'Favoritos' },
];

/**
 * Estudos Bíblicos (RF-050, RF-050a, RF-052, RF-054).
 *
 * As 4 abas são estado interno desta tela, e não rotas separadas: trocar de
 * aba não empilha navegação e o cabeçalho permanece o mesmo, conforme a
 * Definição de Pronto da Fase 7.
 */
export default function EstudosScreen({ navigation }: ConteudosScreenProps<'EstudosLista'>) {
  const [aba, setAba] = useState<Aba>('devocionais');
  const [carregando, setCarregando] = useState(true);

  const [destaque, setDestaque] = useState<Devocional | null>(null);
  const [recentes, setRecentes] = useState<Devocional[]>([]);
  const [seriesDestaque, setSeriesDestaque] = useState<Serie[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [pregacoes, setPregacoes] = useState<Pregacao[]>([]);
  const [favoritos, setFavoritos] = useState<ItemFavorito[]>([]);

  const [filtroSerie, setFiltroSerie] = useState<FiltroSerie>('todas');
  const [busca, setBusca] = useState('');
  const [ordenacao, setOrdenacao] = useState<OrdenacaoPregacao>('recentes');
  const [filtroFavorito, setFiltroFavorito] = useState<TipoConteudo | null>(null);

  const carregar = useCallback(async () => {
    const [hoje, listaRecentes, emDestaque, todasSeries, listaPregacoes, listaFavoritos] =
      await Promise.all([
        getDevocionalDeHoje(),
        getDevocionaisRecentes(),
        getSeriesEmDestaque(),
        getSeries(),
        getPregacoes({ busca, ordenacao }),
        getFavoritos(filtroFavorito),
      ]);

    setDestaque(hoje);
    setRecentes(listaRecentes);
    setSeriesDestaque(emDestaque);
    setSeries(todasSeries);
    setPregacoes(listaPregacoes);
    setFavoritos(listaFavoritos);
    setCarregando(false);
  }, [busca, ordenacao, filtroFavorito]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Voltar de um detalhe pode ter mudado favorito ou progresso.
  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function favoritar(tipo: TipoConteudo, id: string) {
    await alternarFavorito(tipo, id);
    await carregar();
  }

  function abrirFavorito(favorito: ItemFavorito) {
    if (favorito.tipo === 'devocional') {
      navigation.navigate('DevocionalDetalhe', { devocionalId: favorito.item.id });
    } else if (favorito.tipo === 'serie') {
      navigation.navigate('SerieDetalhe', { serieId: favorito.item.id });
    } else {
      navigation.navigate('PregacaoDetalhe', { pregacaoId: favorito.item.id });
    }
  }

  const seriesFiltradas =
    filtroSerie === 'todas' ? series : series.filter((serie) => serie.status === filtroSerie);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <BrandBadge />
        <View style={styles.tituloRow}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Estudos Bíblicos</Text>
          <TouchableOpacity
            style={styles.buscaBotao}
            accessibilityRole="button"
            accessibilityLabel="Buscar"
            onPress={() => {
              setAba('pregacoes');
            }}
          >
            <Ionicons name="search" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.abas}>
          <TabBarInterna<Aba> abas={ABAS} valor={aba} onChange={setAba} />
        </View>
      </View>

      {carregando ? (
        <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
      ) : (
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
          {aba === 'devocionais' && (
            <EstudosAbaDevocionais
              destaque={destaque}
              series={seriesDestaque}
              recentes={recentes}
              onAbrirDevocional={(id) =>
                navigation.navigate('DevocionalDetalhe', { devocionalId: id })
              }
              onAbrirSerie={(id) => navigation.navigate('SerieDetalhe', { serieId: id })}
              onVerTodasSeries={() => setAba('series')}
              onAlternarFavorito={(id) => favoritar('devocional', id)}
            />
          )}

          {aba === 'series' && (
            <EstudosAbaSeries
              series={seriesFiltradas}
              filtro={filtroSerie}
              onFiltrar={setFiltroSerie}
              onAbrirSerie={(id) => navigation.navigate('SerieDetalhe', { serieId: id })}
            />
          )}

          {aba === 'pregacoes' && (
            <EstudosAbaPregacoes
              pregacoes={pregacoes}
              busca={busca}
              onBuscar={setBusca}
              ordenacao={ordenacao}
              onOrdenar={setOrdenacao}
              onAbrir={(id) => navigation.navigate('PregacaoDetalhe', { pregacaoId: id })}
              onAlternarFavorito={(id) => favoritar('pregacao', id)}
            />
          )}

          {aba === 'favoritos' && (
            <EstudosAbaFavoritos
              itens={favoritos}
              filtro={filtroFavorito}
              onFiltrar={setFiltroFavorito}
              onAbrir={abrirFavorito}
              onAlternarFavorito={favoritar}
            />
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  pageTitle: {
    flex: 1,
    fontSize: fontSize['2xl'] + 2,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  buscaBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abas: {
    marginTop: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  carregando: {
    marginTop: spacing['3xl'],
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
});
