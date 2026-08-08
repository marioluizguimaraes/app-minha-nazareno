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
import { BackButton, BrandBadge, EventoListaCard, SegmentedControl } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getUsuario } from '@services/usuarioService';
import { getMeusEventos, cancelarPresenca, type EventoComPresenca } from '@services/eventosService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { AgendaScreenProps } from '@navigation/types';

type Aba = 'proximos' | 'realizados';

/** Meus Eventos Confirmados (RF-024). */
export default function MeusEventosScreen({ navigation }: AgendaScreenProps<'MeusEventos'>) {
  const [aba, setAba] = useState<Aba>('proximos');
  const [proximos, setProximos] = useState<EventoComPresenca[]>([]);
  const [realizados, setRealizados] = useState<EventoComPresenca[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const usuario = await getUsuario();
    const { proximos: p, realizados: r } = await getMeusEventos(usuario.id, new Date());
    setProximos(p);
    setRealizados(r);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  function confirmarCancelamento(evento: EventoComPresenca) {
    Alert.alert('Cancelar presença', `Deseja cancelar sua presença em "${evento.titulo}"?`, [
      { text: 'Manter', style: 'cancel' },
      {
        text: 'Cancelar presença',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelarPresenca(evento.id);
            await carregar();
          } catch (error) {
            Alert.alert('Não foi possível cancelar', (error as Error).message);
          }
        },
      },
    ]);
  }

  const lista = aba === 'proximos' ? proximos : realizados;
  const total = proximos.length + realizados.length;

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
            <Text style={styles.pageTitle}>Meus Eventos</Text>
            <Text style={styles.pageSubtitle}>
              {total} {total === 1 ? 'evento confirmado' : 'eventos confirmados'}
            </Text>
          </View>
        </View>

        <View style={styles.segmented}>
          <SegmentedControl<Aba>
            opcoes={[
              { chave: 'proximos', label: 'Próximos' },
              { chave: 'realizados', label: 'Já realizados' },
            ]}
            valor={aba}
            onChange={setAba}
          />
        </View>

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : lista.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="calendar-clear-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>
              {aba === 'proximos'
                ? 'Você ainda não confirmou presença em nenhum evento futuro.'
                : 'Nenhum evento já realizado por aqui.'}
            </Text>
          </View>
        ) : (
          <View style={styles.lista}>
            {lista.map((evento) => (
              <EventoListaCard
                key={evento.id}
                evento={evento}
                variant="confirmado"
                onPress={() => navigation.navigate('EventoDetalhe', { eventoId: evento.id })}
                // Só faz sentido cancelar presença em evento que ainda vai acontecer.
                rodape={
                  aba === 'proximos' ? (
                    <TouchableOpacity
                      style={styles.cancelarRow}
                      onPress={() => confirmarCancelamento(evento)}
                    >
                      <Ionicons name="close" size={18} color={colors.textSecondary} />
                      <Text style={styles.cancelarLabel}>Cancelar presença</Text>
                    </TouchableOpacity>
                  ) : undefined
                }
              />
            ))}

            <View style={styles.fimDaLista}>
              <View style={styles.fimLinha} />
              <Text style={styles.fimTexto}>Fim da lista</Text>
              <View style={styles.fimLinha} />
            </View>
          </View>
        )}

        {/* Card de CTA para a Agenda, como no protótipo (RF-024) */}
        <View style={styles.ctaCard}>
          <View style={styles.ctaIcone}>
            <Ionicons name="calendar-outline" size={28} color={colors.accentGold} />
          </View>
          <Text style={styles.ctaTitulo}>Quer confirmar presença em mais eventos?</Text>
          <Text style={styles.ctaTexto}>Veja a agenda completa da igreja e não perca nada</Text>
          <TouchableOpacity
            style={styles.ctaBotao}
            onPress={() => navigation.navigate('AgendaLista')}
          >
            <Text style={styles.ctaBotaoLabel}>Ver Agenda</Text>
          </TouchableOpacity>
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
  segmented: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  carregando: {
    marginTop: spacing['2xl'],
  },
  lista: {
    gap: spacing.lg,
  },
  cancelarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  cancelarLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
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
  ctaCard: {
    marginTop: spacing['2xl'],
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  ctaIcone: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTitulo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.white,
  },
  ctaTexto: {
    fontSize: fontSize.sm,
    color: colors.white,
    opacity: 0.85,
    lineHeight: 20,
  },
  ctaBotao: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.white,
  },
  ctaBotaoLabel: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
