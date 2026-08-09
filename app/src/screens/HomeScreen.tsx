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
import { AvisoItem, EventoCard, PalavraDoDiaCarrossel } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getUsuario, type Usuario } from '@services/usuarioService';
import { getPalavraDoDia, type Versiculo } from '@services/versiculosService';
import { getProximosEventos, type Evento } from '@services/eventosService';
import { getAvisosRecentes, type Aviso } from '@services/avisosService';
import { getQuantidadeNaoLidas } from '@services/notificacoesService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { InicioScreenProps } from '@navigation/types';

const PADDING_TELA = spacing.xl;

/** Grade de 5 acessos rápidos (RF-004). */
const ACESSOS_RAPIDOS = [
  { chave: 'agenda', label: 'Agenda', icone: 'calendar-outline' },
  { chave: 'grupos', label: 'Pequenos\nGrupos', icone: 'people-outline' },
  { chave: 'dizimos', label: 'Dízimos e\nOfertas', icone: 'heart-outline' },
  { chave: 'estudos', label: 'Estudos\nBíblicos', icone: 'book-outline' },
  // RF-061: sem transmissão ativa, o atalho fica visível porém desabilitado.
  { chave: 'aoVivo', label: 'Ao Vivo', icone: 'play-circle-outline', desabilitado: true },
] as const;

/** Início / Home (RF-001 a RF-007). */
export default function HomeScreen({ navigation }: InicioScreenProps<'Home'>) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [versiculos, setVersiculos] = useState<Versiculo[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [naoLidas, setNaoLidas] = useState(0);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const [usuarioAtual, palavra, proximos, recentes, contador] = await Promise.all([
      getUsuario(),
      getPalavraDoDia(),
      getProximosEventos(5),
      getAvisosRecentes(5),
      getQuantidadeNaoLidas(),
    ]);

    setUsuario(usuarioAtual);
    setVersiculos(palavra);
    setEventos(proximos);
    setAvisos(recentes);
    setNaoLidas(contador);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Ao voltar da Central de Notificações, o contador do sino pode ter mudado.
  useEffect(() => navigation.addListener('focus', carregar), [navigation, carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  /** Destinos já construídos. `undefined` deixa o atalho inerte. */
  const ATALHOS: Partial<Record<string, () => void>> = {
    agenda: () => navigation.navigate('AgendaLista'),
    grupos: () => navigation.navigate('GruposLista'),
    dizimos: () => navigation.getParent()?.navigate('Dizimos'),
    estudos: () => navigation.getParent()?.navigate('Conteudos'),
  };

  if (carregando) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const primeiroNome = usuario?.nome.split(' ')[0] ?? '';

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
        {/* Saudação personalizada (RF-001) + sino com contador (RF-002) */}
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.hello}>Olá, {primeiroNome}! 👋</Text>
            <Text style={styles.helloSub}>Que bom ter você aqui!</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Notificações"
            onPress={() => navigation.navigate('NotificacoesLista')}
          >
            <Ionicons name="notifications-outline" size={28} color={colors.textPrimary} />
            {naoLidas > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{naoLidas}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <PalavraDoDiaCarrossel versiculos={versiculos} paddingHorizontal={PADDING_TELA} />

        <View style={styles.quickCard}>
          {ACESSOS_RAPIDOS.map((acesso) => {
            const desabilitado = 'desabilitado' in acesso && acesso.desabilitado;
            return (
              <TouchableOpacity
                key={acesso.chave}
                style={styles.quickItem}
                activeOpacity={0.7}
                disabled={desabilitado}
                accessibilityState={{ disabled: desabilitado }}
                // Agenda (Fase 3) e Dízimos (Fase 5) já existem; os demais
                // atalhos entram quando suas fases forem construídas.
                onPress={ATALHOS[acesso.chave]}
              >
                <View style={[styles.quickIcon, desabilitado && styles.quickIconOff]}>
                  <Ionicons
                    name={acesso.icone}
                    size={24}
                    color={desabilitado ? colors.textSecondary : colors.textPrimary}
                  />
                </View>
                <Text style={[styles.quickLabel, desabilitado && styles.quickLabelOff]}>
                  {acesso.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Próximos Eventos (RF-005) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Próximos Eventos</Text>
          <TouchableOpacity
            style={styles.seeAll}
            onPress={() => navigation.navigate('AgendaLista')}
          >
            <Text style={styles.seeAllText}>Ver todos</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.accentOlive} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.eventosRow}
        >
          {eventos.map((evento) => (
            <EventoCard
              key={evento.id}
              evento={evento}
              onPress={() => navigation.navigate('EventoDetalhe', { eventoId: evento.id })}
            />
          ))}
        </ScrollView>

        {/* Avisos (RF-006) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Avisos</Text>
          <TouchableOpacity
            style={styles.seeAll}
            onPress={() => navigation.navigate('AvisosLista')}
          >
            <Text style={styles.seeAllText}>Ver todos</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.accentOlive} />
          </TouchableOpacity>
        </View>
        <View style={styles.avisosCard}>
          {avisos.map((aviso, index) => (
            <AvisoItem
              key={aviso.id}
              aviso={aviso}
              ultimo={index === avisos.length - 1}
              onPress={() => navigation.navigate('AvisoDetalhe', { avisoId: aviso.id })}
            />
          ))}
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
    paddingHorizontal: PADDING_TELA,
    paddingBottom: spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  greeting: {
    flex: 1,
    gap: spacing.xs,
  },
  hello: {
    fontSize: fontSize['2xl'] + 2,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  helloSub: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.full,
    backgroundColor: colors.accentNotification,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.white,
  },
  quickCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  quickItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.md,
  },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIconOff: {
    backgroundColor: colors.divider,
  },
  quickLabel: {
    fontSize: fontSize.xs,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 16,
  },
  quickLabelOff: {
    color: colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  seeAllText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  eventosRow: {
    gap: spacing.lg,
    paddingRight: spacing.xl,
  },
  avisosCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
