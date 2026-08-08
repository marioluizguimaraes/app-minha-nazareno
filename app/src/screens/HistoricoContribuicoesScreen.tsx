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
import { BackButton, BrandBadge, CardNavy, Chip } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getUsuario } from '@services/usuarioService';
import { getContribuicoes, getTotais, type Contribuicao } from '@services/contribuicoesService';
import { formatarMoeda } from '@utils/moeda';
import { mesEAno, diaEMesCurto } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { DizimosScreenProps } from '@navigation/types';

type ChaveFiltro = 'todos' | 'mes' | 'trimestre' | 'anoAtual' | 'anoAnterior';

const ICONES_TIPO = {
  dizimo: 'heart-outline',
  oferta: 'gift-outline',
  campanha: 'megaphone-outline',
  missoes: 'globe-outline',
} as const;

const ROTULOS_TIPO = {
  dizimo: 'Dízimo',
  oferta: 'Oferta',
  campanha: 'Campanha',
  missoes: 'Missões',
};

const ROTULOS_METODO = {
  pix: 'Pix',
  cartao: 'Cartão',
};

/** Decide se a contribuição entra no filtro de período selecionado. */
function dentroDoFiltro(contribuicao: Contribuicao, filtro: ChaveFiltro, agora: Date) {
  const data = new Date(contribuicao.dataHora);
  switch (filtro) {
    case 'mes':
      return data.getFullYear() === agora.getFullYear() && data.getMonth() === agora.getMonth();
    case 'trimestre': {
      const limite = new Date(agora);
      limite.setMonth(limite.getMonth() - 3);
      return data >= limite;
    }
    case 'anoAtual':
      return data.getFullYear() === agora.getFullYear();
    case 'anoAnterior':
      return data.getFullYear() === agora.getFullYear() - 1;
    default:
      return true;
  }
}

/** Histórico de Contribuições (RF-045). */
export default function HistoricoContribuicoesScreen({
  navigation,
}: DizimosScreenProps<'Historico'>) {
  const [contribuicoes, setContribuicoes] = useState<Contribuicao[]>([]);
  const [totais, setTotais] = useState({ totalAno: 0, totalMes: 0 });
  const [filtro, setFiltro] = useState<ChaveFiltro>('todos');
  const [carregando, setCarregando] = useState(true);
  const [agora] = useState(() => new Date());

  const carregar = useCallback(async () => {
    const usuario = await getUsuario();
    const [lista, somas] = await Promise.all([
      getContribuicoes(usuario.id),
      getTotais(usuario.id, agora),
    ]);
    setContribuicoes(lista);
    setTotais(somas);
    setCarregando(false);
  }, [agora]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const filtros: { chave: ChaveFiltro; label: string }[] = useMemo(
    () => [
      { chave: 'todos', label: 'Todos' },
      { chave: 'mes', label: 'Este mês' },
      { chave: 'trimestre', label: 'Últimos 3 meses' },
      { chave: 'anoAtual', label: String(agora.getFullYear()) },
      { chave: 'anoAnterior', label: String(agora.getFullYear() - 1) },
    ],
    [agora],
  );

  /** Agrupa por "Mês Ano", preservando a ordem decrescente da lista. */
  const grupos = useMemo(() => {
    const filtradas = contribuicoes.filter((c) => dentroDoFiltro(c, filtro, agora));
    const mapa = new Map<string, Contribuicao[]>();
    filtradas.forEach((contribuicao) => {
      const chave = mesEAno(contribuicao.dataHora);
      mapa.set(chave, [...(mapa.get(chave) ?? []), contribuicao]);
    });
    return Array.from(mapa.entries());
  }, [contribuicoes, filtro, agora]);

  if (carregando) {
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
        <BrandBadge />
        <View style={styles.tituloRow}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Histórico</Text>
        </View>

        <CardNavy style={styles.resumo}>
          <View style={styles.resumoColuna}>
            <Text style={styles.resumoLabel}>TOTAL EM {agora.getFullYear()}</Text>
            <Text style={styles.resumoValor}>{formatarMoeda(totais.totalAno)}</Text>
          </View>
          <View style={styles.resumoDivisoria} />
          <View style={styles.resumoColuna}>
            <Text style={styles.resumoLabel}>ESTE MÊS</Text>
            <Text style={styles.resumoValor}>{formatarMoeda(totais.totalMes)}</Text>
          </View>
        </CardNavy>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosRow}
        >
          {filtros.map((item) => (
            <Chip
              key={item.chave}
              label={item.label}
              ativo={filtro === item.chave}
              onPress={() => setFiltro(item.chave)}
            />
          ))}
        </ScrollView>

        {grupos.length === 0 ? (
          <View style={styles.vazio}>
            <Text style={styles.vazioText}>Nenhuma contribuição encontrada neste período.</Text>
          </View>
        ) : (
          grupos.map(([mes, itens]) => (
            <View key={mes}>
              <Text style={styles.grupoTitulo}>{mes}</Text>
              <View style={styles.grupoCard}>
                {itens.map((contribuicao, index) => (
                  <View
                    key={contribuicao.id}
                    style={[styles.item, index < itens.length - 1 && styles.itemComDivisoria]}
                  >
                    <View style={styles.itemIcone}>
                      <Ionicons
                        name={ICONES_TIPO[contribuicao.tipo]}
                        size={22}
                        color={colors.accentOlive}
                      />
                    </View>

                    <View style={styles.itemTexts}>
                      <Text style={styles.itemTitulo} numberOfLines={1}>
                        {contribuicao.campanha?.nome ?? ROTULOS_TIPO[contribuicao.tipo]}
                      </Text>
                      <Text style={styles.itemMeta}>
                        {diaEMesCurto(contribuicao.dataHora)} •{' '}
                        {ROTULOS_METODO[contribuicao.metodo]}
                      </Text>
                    </View>

                    <View style={styles.itemDireita}>
                      <Text style={styles.itemValor}>{formatarMoeda(contribuicao.valor)}</Text>
                      <View style={styles.statusRow}>
                        <Ionicons name="checkmark-circle" size={14} color={colors.accentOlive} />
                        <Text style={styles.statusText}>Confirmado</Text>
                      </View>
                    </View>

                    <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                  </View>
                ))}
              </View>
            </View>
          ))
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
  centro: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  pageTitle: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  resumoColuna: {
    flex: 1,
    gap: spacing.sm,
  },
  resumoDivisoria: {
    width: 1,
    alignSelf: 'stretch',
    marginHorizontal: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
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
  filtrosRow: {
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingRight: spacing.xl,
  },
  grupoTitulo: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  grupoCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  itemComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  itemIcone: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  itemTitulo: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  itemMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  itemDireita: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  itemValor: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontSize: fontSize.xs,
    color: colors.accentOlive,
  },
  vazio: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  vazioText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
