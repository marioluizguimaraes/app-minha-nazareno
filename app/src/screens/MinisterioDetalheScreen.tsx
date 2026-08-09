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
  Share,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, ImagemComFallback } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getMinisterioPorId,
  getProximaEscalaDoMinisterio,
  solicitarInscricao,
  sairDoMinisterio,
  temSolicitacaoPendente,
  type Ministerio,
  type Escala,
} from '@services/ministeriosService';
import { diasAtuacaoPorExtenso, diaSemanaEDataEHora } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ServirScreenProps } from '@navigation/types';

const MAX_AVATARES_LISTA = 5;
const MAX_EQUIPE_VISIVEL = 9;

/**
 * Detalhe do Ministério (RF-103, RF-104, RF-105).
 *
 * Suporta dois estados, no mesmo padrão do Detalhe do Grupo (Fase 4):
 * visitante (botão "Quero Servir") e voluntário (seção "Minha Escalação
 * neste Ministério", com acesso à tela completa de Escalação).
 */
export default function MinisterioDetalheScreen({
  navigation,
  route,
}: ServirScreenProps<'MinisterioDetalhe'>) {
  const { ministerioId } = route.params;
  const [ministerio, setMinisterio] = useState<Ministerio | null>(null);
  const [proximaEscala, setProximaEscala] = useState<Escala | undefined>(undefined);
  const [solicitando, setSolicitando] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const carregar = useCallback(async () => {
    const [encontrado, escala] = await Promise.all([
      getMinisterioPorId(ministerioId),
      getProximaEscalaDoMinisterio(ministerioId),
    ]);
    setMinisterio(encontrado ?? null);
    setProximaEscala(escala);
  }, [ministerioId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function compartilhar() {
    if (!ministerio) return;
    await Share.share({
      message: `${ministerio.nome}\nLíder: ${ministerio.lider.nome}\n${diasAtuacaoPorExtenso(ministerio.diasAtuacao)}`,
    });
  }

  async function quererServir() {
    if (!ministerio) return;
    setSolicitando(true);
    try {
      await solicitarInscricao(ministerio.id);
      Alert.alert(
        'Solicitação enviada!',
        `${ministerio.lider.nome} vai analisar seu pedido para servir no ${ministerio.nome}.`,
      );
    } catch (error) {
      Alert.alert('Não foi possível enviar sua solicitação', (error as Error).message);
    } finally {
      setSolicitando(false);
    }
  }

  function confirmarSaida() {
    if (!ministerio) return;
    Alert.alert(
      'Sair do ministério',
      `Tem certeza que deseja sair do ${ministerio.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: executarSaida },
      ],
    );
  }

  async function executarSaida() {
    if (!ministerio) return;
    setSaindo(true);
    try {
      await sairDoMinisterio(ministerio.id);
      await carregar();
    } catch (error) {
      Alert.alert('Não foi possível sair do ministério', (error as Error).message);
    } finally {
      setSaindo(false);
    }
  }

  function falarComLider() {
    if (!ministerio) return;
    Alert.alert('Falar com o líder', 'Esta funcionalidade será construída em uma fase futura.');
  }

  if (!ministerio) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const solicitacaoPendente = temSolicitacaoPendente(ministerio.id);
  const equipeVisivel = ministerio.voluntarios.slice(0, MAX_EQUIPE_VISIVEL);
  const equipeRestante = ministerio.voluntarios.length - equipeVisivel.length;

  return (
    <View style={styles.safe}>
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
        <ImagemComFallback uri={ministerio.imagemUrl} style={styles.capa} iconSize={48}>
          {/* O padding fica no View interno: o SafeAreaView nativo do RN pode
              ignorar paddingHorizontal aplicado diretamente nele no iOS. */}
          <SafeAreaView>
            <View style={styles.capaHeader}>
              <TouchableOpacity
                style={styles.capaBotao}
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
              >
                <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.capaBotao}
                onPress={compartilhar}
                accessibilityRole="button"
                accessibilityLabel="Compartilhar ministério"
              >
                <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <View style={styles.categoriaBadge}>
            <Text style={styles.categoriaLabel}>{ministerio.categoriaLabel.toUpperCase()}</Text>
          </View>
        </ImagemComFallback>

        <View style={styles.conteudo}>
          {ministerio.souVoluntario && (
            <View style={styles.souVoluntarioBadge}>
              <Ionicons name="checkmark-circle" size={16} color={colors.accentOlive} />
              <Text style={styles.souVoluntarioLabel}>Você serve aqui</Text>
            </View>
          )}

          <Text style={styles.titulo}>{ministerio.nome}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>Líder: {ministerio.lider.nome}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>{diasAtuacaoPorExtenso(ministerio.diasAtuacao)}</Text>
          </View>

          <View style={styles.equipeResumoRow}>
            <View style={styles.avataresRow}>
              {ministerio.voluntarios.slice(0, MAX_AVATARES_LISTA).map((pessoa, index) => (
                <View key={pessoa.id} style={[styles.avatarSobreposto, { marginLeft: index === 0 ? 0 : -12 }]}>
                  <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} size={36} />
                </View>
              ))}
            </View>
            <Text style={styles.equipeContagem}>
              {ministerio.voluntarios.length}{' '}
              {ministerio.voluntarios.length === 1 ? 'voluntário' : 'voluntários'}
            </Text>

            {!ministerio.souVoluntario && ministerio.aceitaNovosVoluntarios && (
              <View style={styles.aceitaBadge}>
                <Text style={styles.aceitaLabel}>Aceita novos voluntários</Text>
              </View>
            )}
          </View>

          {ministerio.souVoluntario && (
            <View style={styles.escalaCard}>
              <View style={styles.escalaTextos}>
                <Text style={styles.escalaLabel}>SUA PRÓXIMA ESCALA</Text>
                {proximaEscala ? (
                  <>
                    <Text style={styles.escalaData}>
                      {diaSemanaEDataEHora(proximaEscala.dataHora)}
                    </Text>
                    <View style={styles.escalaFuncaoRow}>
                      <Ionicons name="person-outline" size={16} color={colors.white} />
                      <Text style={styles.escalaFuncao}>Função: {proximaEscala.funcao}</Text>
                    </View>
                  </>
                ) : (
                  <Text style={styles.escalaData}>Nenhuma escala futura por aqui.</Text>
                )}
                <TouchableOpacity
                  style={styles.escalaBotao}
                  onPress={() => navigation.navigate('Escalacao')}
                >
                  <Text style={styles.escalaBotaoLabel}>Ver Minha Escalação Completa</Text>
                </TouchableOpacity>
              </View>
              <Ionicons name="calendar" size={40} color={colors.accentGold} />
            </View>
          )}

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Sobre o ministério</Text>
          <Text style={styles.descricao}>{ministerio.descricao}</Text>

          {!ministerio.souVoluntario && ministerio.oQueVaiFazer.length > 0 && (
            <>
              <View style={styles.divisoria} />
              <Text style={styles.sectionTitle}>O que você vai fazer</Text>
              <View style={styles.checklist}>
                {ministerio.oQueVaiFazer.map((item) => (
                  <View key={item} style={styles.checklistItem}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accentOlive} />
                    <Text style={styles.checklistTexto}>{item}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Líder do ministério</Text>
          <View style={styles.liderCard}>
            <Avatar nome={ministerio.lider.nome} fotoUrl={ministerio.lider.fotoUrl} size={52} />
            <View style={styles.liderTextos}>
              <Text style={styles.liderNome}>{ministerio.lider.nome}</Text>
              <Text style={styles.liderDesde}>Líder desde {ministerio.liderDesde}</Text>
            </View>
            {ministerio.souVoluntario && (
              <TouchableOpacity style={styles.falarBotao} onPress={falarComLider}>
                <Ionicons name="chatbubble-outline" size={16} color={colors.accentOlive} />
                <Text style={styles.falarBotaoLabel}>Falar com o líder</Text>
              </TouchableOpacity>
            )}
          </View>

          {ministerio.souVoluntario && (
            <>
              <View style={styles.divisoria} />
              <Text style={styles.sectionTitle}>Equipe ({ministerio.voluntarios.length})</Text>
              <View style={styles.equipeGrid}>
                {equipeVisivel.map((pessoa) => (
                  <View key={pessoa.id} style={styles.equipeItem}>
                    <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} size={56} />
                    <Text style={styles.equipeNome} numberOfLines={1}>
                      {pessoa.nome.split(' ')[0]}
                    </Text>
                  </View>
                ))}
                {equipeRestante > 0 && (
                  <View style={styles.equipeItem}>
                    <View style={styles.equipeMais}>
                      <Text style={styles.equipeMaisLabel}>+{equipeRestante}</Text>
                    </View>
                  </View>
                )}
              </View>
            </>
          )}

          {!ministerio.souVoluntario && (
            <View style={styles.avisoRow}>
              <Ionicons name="information-circle-outline" size={20} color={colors.accentOlive} />
              <Text style={styles.avisoText}>
                Sua solicitação será enviada ao líder para aprovação
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <SafeAreaView style={styles.footerSafe}>
        <View style={styles.footer}>
          {ministerio.souVoluntario ? (
            <Button
              label="Sair do Ministério"
              variant="destrutivo"
              loading={saindo}
              onPress={confirmarSaida}
            />
          ) : (
            <Button
              label={solicitacaoPendente ? 'Solicitação enviada' : 'Quero Servir'}
              disabled={solicitacaoPendente || !ministerio.aceitaNovosVoluntarios}
              loading={solicitando}
              onPress={quererServir}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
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
    paddingBottom: spacing['2xl'],
  },
  capa: {
    height: 320,
    justifyContent: 'space-between',
  },
  capaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  capaBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriaBadge: {
    alignSelf: 'flex-start',
    marginLeft: spacing.xl,
    // Precisa limpar a sobreposição do card de conteúdo (marginTop negativo
    // logo abaixo), senão o card corta a base do badge.
    marginBottom: spacing['2xl'] + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.accentDark,
  },
  categoriaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.white,
  },
  conteudo: {
    marginTop: -spacing['2xl'],
    backgroundColor: colors.bgPrimary,
    borderTopLeftRadius: radius.xl + spacing.sm,
    borderTopRightRadius: radius.xl + spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  souVoluntarioBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.categoriaCultoBg,
  },
  souVoluntarioLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  titulo: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  equipeResumoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  avataresRow: {
    flexDirection: 'row',
  },
  avatarSobreposto: {
    borderWidth: 2,
    borderColor: colors.bgPrimary,
    borderRadius: radius.full,
  },
  equipeContagem: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  aceitaBadge: {
    flex: 1,
    alignItems: 'flex-end',
  },
  aceitaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textPrimary,
    backgroundColor: colors.iconBg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  escalaCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  escalaTextos: {
    flex: 1,
    gap: spacing.sm,
  },
  escalaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  escalaData: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.white,
  },
  escalaFuncaoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  escalaFuncao: {
    fontSize: fontSize.sm,
    color: colors.white,
  },
  escalaBotao: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.white,
  },
  escalaBotaoLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  divisoria: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  descricao: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  checklist: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  checklistTexto: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  liderCard: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  liderTextos: {
    flex: 1,
    gap: spacing.xs,
  },
  liderNome: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  liderDesde: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  falarBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.accentOlive,
  },
  falarBotaoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.accentOlive,
  },
  equipeGrid: {
    marginTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  equipeItem: {
    width: 72,
    alignItems: 'center',
    gap: spacing.sm,
  },
  equipeNome: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  equipeMais: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equipeMaisLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.accentOlive,
  },
  avisoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avisoText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  footerSafe: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.bgPrimary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
});
