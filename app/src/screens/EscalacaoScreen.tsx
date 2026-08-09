import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { BackButton, BrandBadge, Chip, EscalaCard, SegmentedControl } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getMinhaEscalacao,
  confirmarEscala,
  avisarIndisponibilidade,
  type Escala,
} from '@services/ministeriosService';
import { mesEAno } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ServirScreenProps } from '@navigation/types';

type Aba = 'proximas' | 'anteriores';
type ChavePeriodo = 'esteMes' | 'proximoMes' | 'todas';

/** Minha Escalação (RF-106, RF-107, RF-108). */
export default function EscalacaoScreen({ navigation }: ServirScreenProps<'Escalacao'>) {
  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [aba, setAba] = useState<Aba>('proximas');
  const [periodo, setPeriodo] = useState<ChavePeriodo>('esteMes');
  const [referenciaMes, setReferenciaMes] = useState(() => new Date());
  const [carregando, setCarregando] = useState(true);
  const [salvandoId, setSalvandoId] = useState<string | null>(null);
  const [agora] = useState(() => new Date());

  const carregar = useCallback(async () => {
    const lista = await getMinhaEscalacao();
    setEscalas(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const listados = useMemo(() => {
    const porPeriodo = escalas.filter((escala) => {
      const data = new Date(escala.dataHora);
      return aba === 'proximas' ? data >= agora : data < agora;
    });

    const ordenadas = [...porPeriodo].sort((a, b) =>
      aba === 'proximas' ? a.dataHora.localeCompare(b.dataHora) : b.dataHora.localeCompare(a.dataHora),
    );

    if (aba !== 'proximas' || periodo === 'todas') return ordenadas;

    return ordenadas.filter((escala) => {
      const data = new Date(escala.dataHora);
      return (
        data.getMonth() === referenciaMes.getMonth() &&
        data.getFullYear() === referenciaMes.getFullYear()
      );
    });
  }, [escalas, aba, periodo, referenciaMes, agora]);

  function selecionarPeriodo(chave: ChavePeriodo) {
    setPeriodo(chave);
    if (chave === 'esteMes') setReferenciaMes(new Date(agora));
    if (chave === 'proximoMes') {
      const proximo = new Date(agora);
      proximo.setMonth(proximo.getMonth() + 1);
      setReferenciaMes(proximo);
    }
  }

  function deslocarMes(passos: number) {
    setReferenciaMes((atual) => {
      const nova = new Date(atual);
      nova.setMonth(nova.getMonth() + passos);
      return nova;
    });
  }

  async function confirmar(escala: Escala) {
    setSalvandoId(escala.id);
    try {
      await confirmarEscala(escala.id);
      await carregar();
    } catch (error) {
      Alert.alert('Não foi possível confirmar presença', (error as Error).message);
    } finally {
      setSalvandoId(null);
    }
  }

  function avisarIndisponivel(escala: Escala) {
    Alert.alert(
      'Avisar indisponibilidade',
      `Deseja avisar ${escala.ministerio.nome} que não poderá servir em ${escala.funcao}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Avisar',
          style: 'destructive',
          onPress: async () => {
            setSalvandoId(escala.id);
            try {
              await avisarIndisponibilidade(escala.id);
              await carregar();
            } catch (error) {
              Alert.alert('Não foi possível enviar o aviso', (error as Error).message);
            } finally {
              setSalvandoId(null);
            }
          },
        },
      ],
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
          <Text style={styles.pageTitle}>Minha Escalação</Text>
        </View>

        <View style={styles.segmented}>
          <SegmentedControl<Aba>
            opcoes={[
              { chave: 'proximas', label: 'Próximas' },
              { chave: 'anteriores', label: 'Anteriores' },
            ]}
            valor={aba}
            onChange={setAba}
          />
        </View>

        {aba === 'proximas' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtrosRow}
          >
            <Chip
              label="Este mês"
              ativo={periodo === 'esteMes'}
              onPress={() => selecionarPeriodo('esteMes')}
            />
            <Chip
              label="Próximo mês"
              ativo={periodo === 'proximoMes'}
              onPress={() => selecionarPeriodo('proximoMes')}
            />
            <Chip
              label="Todas"
              ativo={periodo === 'todas'}
              onPress={() => selecionarPeriodo('todas')}
            />
          </ScrollView>
        )}

        {aba === 'proximas' && periodo !== 'todas' && (
          <View style={styles.mesNavRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              onPress={() => deslocarMes(-1)}
            >
              <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.mesNavTexto}>{mesEAno(referenciaMes.toISOString())}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Próximo mês"
              onPress={() => deslocarMes(1)}
            >
              <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        )}

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : listados.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="calendar-clear-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>
              {aba === 'proximas'
                ? 'Nenhuma escala futura neste filtro.'
                : 'Nenhuma escala anterior neste filtro.'}
            </Text>
          </View>
        ) : (
          <View style={styles.lista}>
            {listados.map((escala) => (
              <EscalaCard
                key={escala.id}
                escala={escala}
                salvando={salvandoId === escala.id}
                onConfirmar={() => confirmar(escala)}
                onAvisarIndisponibilidade={() => avisarIndisponivel(escala)}
              />
            ))}

            <View style={styles.fimDaLista}>
              <View style={styles.fimLinha} />
              <Text style={styles.fimTexto}>Fim da lista</Text>
              <View style={styles.fimLinha} />
            </View>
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
  pageTitle: {
    flex: 1,
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  segmented: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  filtrosRow: {
    gap: spacing.md,
    alignItems: 'center',
    paddingBottom: spacing.lg,
    paddingRight: spacing.xl,
  },
  mesNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceCard,
  },
  mesNavTexto: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  carregando: {
    marginTop: spacing['2xl'],
  },
  lista: {
    gap: spacing.lg,
  },
  fimDaLista: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  fimLinha: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  fimTexto: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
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
