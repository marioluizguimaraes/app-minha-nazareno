import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { BackButton, BrandBadge, CATEGORIAS, Chip, EventoListaCard } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getEventosDoPeriodo,
  getDiasComEvento,
  intervaloDoPeriodo,
  deslocarPeriodo,
  type CategoriaEvento,
  type EventoComPresenca,
  type PeriodoAgenda,
} from '@services/eventosService';
import { intervaloPorExtenso } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { AgendaScreenProps } from '@navigation/types';

const PERIODOS: { chave: PeriodoAgenda; label: string }[] = [
  { chave: 'semana', label: 'Semana' },
  { chave: 'mes', label: 'Mês' },
  { chave: 'bimestre', label: 'Bimestre' },
  { chave: 'semestre', label: 'Semestre' },
  { chave: 'ano', label: 'Ano' },
];

const INICIAIS_DA_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const CATEGORIAS_FILTRO: (CategoriaEvento | null)[] = [
  null,
  'culto',
  'jovens',
  'especial',
  'grupos',
];

/** Agenda / Listagem de Eventos (RF-020, RF-020a, RF-020b, RF-020c). */
export default function AgendaScreen({ navigation }: AgendaScreenProps<'AgendaLista'>) {
  const [periodo, setPeriodo] = useState<PeriodoAgenda>('semana');
  const [referencia, setReferencia] = useState(() => new Date());
  const [categoria, setCategoria] = useState<CategoriaEvento | null>(null);
  const [eventos, setEventos] = useState<EventoComPresenca[]>([]);
  const [diasComEvento, setDiasComEvento] = useState<Set<string>>(new Set());
  const [carregando, setCarregando] = useState(true);
  const [hoje] = useState(() => new Date());

  const { inicio, fim } = useMemo(
    () => intervaloDoPeriodo(periodo, referencia),
    [periodo, referencia],
  );

  const carregar = useCallback(async () => {
    const [lista, dias] = await Promise.all([
      getEventosDoPeriodo({ periodo, referencia, categoria }),
      getDiasComEvento(inicio, fim),
    ]);
    setEventos(lista);
    setDiasComEvento(dias);
    setCarregando(false);
  }, [periodo, referencia, categoria, inicio, fim]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Ao voltar do Detalhe, o RSVP pode ter mudado — recarrega a lista.
  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  /** Dias do intervalo, para a faixa da semana (RF-020c). */
  const diasDaSemana = useMemo(() => {
    if (periodo !== 'semana') return [];
    return Array.from({ length: 7 }, (_, i) => {
      const dia = new Date(inicio);
      dia.setDate(inicio.getDate() + i);
      return dia;
    });
  }, [periodo, inicio]);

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
          <Text style={styles.pageTitle}>Agenda</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Ir para hoje"
            onPress={() => setReferencia(new Date())}
          >
            <Ionicons name="calendar-outline" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Seletor de período (RF-020a) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periodosRow}
        >
          {PERIODOS.map((item) => (
            <Chip
              key={item.chave}
              label={item.label}
              ativo={periodo === item.chave}
              onPress={() => setPeriodo(item.chave)}
            />
          ))}
        </ScrollView>

        <View style={styles.navegacaoRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Período anterior"
            onPress={() => setReferencia(deslocarPeriodo(periodo, referencia, -1))}
          >
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.intervaloText}>{intervaloPorExtenso(inicio, fim)}</Text>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Próximo período"
            onPress={() => setReferencia(deslocarPeriodo(periodo, referencia, 1))}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.hojeBotao} onPress={() => setReferencia(new Date())}>
            <Text style={styles.hojeLabel}>Hoje</Text>
          </TouchableOpacity>
        </View>

        {/* Faixa de dias com indicador de evento (RF-020c) */}
        {diasDaSemana.length > 0 && (
          <View style={styles.faixaDias}>
            {diasDaSemana.map((dia, index) => {
              const ehHoje = dia.toDateString() === hoje.toDateString();
              const temEvento = diasComEvento.has(dia.toDateString());
              return (
                <View key={dia.toISOString()} style={styles.diaItem}>
                  <Text style={styles.diaInicial}>{INICIAIS_DA_SEMANA[index]}</Text>
                  <View style={[styles.diaNumeroWrapper, ehHoje && styles.diaHoje]}>
                    <Text style={[styles.diaNumero, ehHoje && styles.diaNumeroHoje]}>
                      {dia.getDate()}
                    </Text>
                  </View>
                  <View style={[styles.diaDot, temEvento && styles.diaDotAtivo]} />
                </View>
              );
            })}
          </View>
        )}

        {/* Filtro por categoria (RF-020) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriasRow}
        >
          {CATEGORIAS_FILTRO.map((chave) => (
            <Chip
              key={chave ?? 'todos'}
              label={chave ? CATEGORIAS[chave].plural : 'Todos'}
              ativo={categoria === chave}
              onPress={() => setCategoria(chave)}
            />
          ))}
        </ScrollView>

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : eventos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="calendar-clear-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>
              Nenhum evento neste período{categoria ? ' para esta categoria' : ''}.
            </Text>
          </View>
        ) : (
          <View style={styles.lista}>
            {eventos.map((evento) => (
              <EventoListaCard
                key={evento.id}
                evento={evento}
                onPress={() => navigation.navigate('EventoDetalhe', { eventoId: evento.id })}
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
  pageTitle: {
    flex: 1,
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  periodosRow: {
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingRight: spacing.xl,
  },
  navegacaoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  intervaloText: {
    flex: 1,
    textAlign: 'center',
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  hojeBotao: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hojeLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  faixaDias: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  diaItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  diaInicial: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  diaNumeroWrapper: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaHoje: {
    backgroundColor: colors.accentOlive,
  },
  diaNumero: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  diaNumeroHoje: {
    color: colors.white,
  },
  diaDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.transparent,
  },
  diaDotAtivo: {
    backgroundColor: colors.accentGold,
  },
  categoriasRow: {
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingRight: spacing.xl,
  },
  carregando: {
    marginTop: spacing['2xl'],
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
