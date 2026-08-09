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
import { BackButton, BrandBadge, NotificacaoItem } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
  type Notificacao,
} from '@services/notificacoesService';
import { rotuloPeriodoRelativo } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { InicioScreenProps } from '@navigation/types';

/** Central de Notificações (RF-072). */
export default function NotificacoesScreen({ navigation }: InicioScreenProps<'NotificacoesLista'>) {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [marcandoTodas, setMarcandoTodas] = useState(false);
  const [agora] = useState(() => new Date());

  const carregar = useCallback(async () => {
    const lista = await getNotificacoes();
    setNotificacoes(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  const totalNaoLidas = useMemo(
    () => notificacoes.filter((notificacao) => !notificacao.lida).length,
    [notificacoes],
  );

  /** Agrupa por período, preservando a ordem (a lista já vem decrescente por data). */
  const grupos = useMemo(() => {
    const mapa = new Map<string, Notificacao[]>();
    notificacoes.forEach((notificacao) => {
      const chave = rotuloPeriodoRelativo(notificacao.dataHora, agora);
      mapa.set(chave, [...(mapa.get(chave) ?? []), notificacao]);
    });
    return Array.from(mapa.entries());
  }, [notificacoes, agora]);

  /**
   * Ao tocar numa notificação: marca como lida (se ainda não estava) e, se
   * ela referenciar um conteúdo do app, navega direto para o card
   * detalhado correspondente — evento, aviso, grupo, estudo ou histórico.
   */
  async function abrir(notificacao: Notificacao) {
    if (!notificacao.lida) {
      await marcarComoLida(notificacao.id);
      await carregar();
    }

    const { tipoConteudo, conteudoId } = notificacao;
    switch (tipoConteudo) {
      case 'evento':
        if (conteudoId) navigation.navigate('EventoDetalhe', { eventoId: conteudoId });
        break;
      case 'aviso':
        if (conteudoId) navigation.navigate('AvisoDetalhe', { avisoId: conteudoId });
        break;
      case 'grupo':
        if (conteudoId) navigation.navigate('GrupoDetalhe', { grupoId: conteudoId });
        break;
      case 'devocional':
        if (conteudoId) {
          navigation
            .getParent()
            ?.navigate('Conteudos', { screen: 'DevocionalDetalhe', params: { devocionalId: conteudoId } });
        }
        break;
      case 'serie':
        if (conteudoId) {
          navigation
            .getParent()
            ?.navigate('Conteudos', { screen: 'SerieDetalhe', params: { serieId: conteudoId } });
        }
        break;
      case 'pregacao':
        if (conteudoId) {
          navigation
            .getParent()
            ?.navigate('Conteudos', { screen: 'PregacaoDetalhe', params: { pregacaoId: conteudoId } });
        }
        break;
      case 'contribuicao':
        // Não há um card individual por contribuição — o mais próximo do
        // "conteúdo" é o Histórico, onde ela aparece listada.
        navigation.getParent()?.navigate('Dizimos', { screen: 'Historico' });
        break;
    }
  }

  async function marcarTodas() {
    setMarcandoTodas(true);
    try {
      await marcarTodasComoLidas();
      await carregar();
    } finally {
      setMarcandoTodas(false);
    }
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
          <Text style={styles.pageTitle}>Notificações</Text>
          <TouchableOpacity
            style={styles.iconBotao}
            accessibilityRole="button"
            accessibilityLabel="Preferências de notificação"
            onPress={() => navigation.navigate('Preferencias')}
          >
            <Ionicons name="settings-outline" size={22} color={colors.accentOlive} />
          </TouchableOpacity>
        </View>

        {totalNaoLidas > 0 && (
          <TouchableOpacity
            style={styles.marcarTodasRow}
            onPress={marcarTodas}
            disabled={marcandoTodas}
            accessibilityRole="button"
          >
            <Text style={styles.marcarTodasLabel}>
              {marcandoTodas ? 'Marcando...' : 'Marcar todas como lidas'}
            </Text>
          </TouchableOpacity>
        )}

        {carregando ? (
          <ActivityIndicator color={colors.accentOlive} style={styles.carregando} />
        ) : grupos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="notifications-off-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.vazioText}>Você ainda não recebeu nenhuma notificação.</Text>
          </View>
        ) : (
          <>
            {grupos.map(([periodo, itens]) => (
              <View key={periodo}>
                <Text style={styles.grupoTitulo}>{periodo.toUpperCase()}</Text>
                <View style={styles.grupoLista}>
                  {itens.map((notificacao) => (
                    <NotificacaoItem
                      key={notificacao.id}
                      notificacao={notificacao}
                      mostrarDia={periodo !== 'Hoje'}
                      onPress={() => abrir(notificacao)}
                    />
                  ))}
                </View>
              </View>
            ))}

            <View style={styles.fimDaLista}>
              <View style={styles.fimLinha} />
              <Text style={styles.fimTexto}>Você viu todas as notificações</Text>
              <View style={styles.fimLinha} />
            </View>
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
  pageTitle: {
    flex: 1,
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  iconBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcarTodasRow: {
    alignSelf: 'flex-end',
    marginTop: spacing.xl,
  },
  marcarTodasLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  carregando: {
    marginTop: spacing['2xl'],
  },
  grupoTitulo: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  grupoLista: {
    gap: spacing.md,
  },
  fimDaLista: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing['2xl'],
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
