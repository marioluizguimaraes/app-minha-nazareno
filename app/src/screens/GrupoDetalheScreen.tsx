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
  getGrupoPorId,
  solicitarParticipacao,
  sairDoGrupo,
  temSolicitacaoPendente,
  type Grupo,
} from '@services/gruposService';
import { recorrenciaSemanal } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { GruposScreenProps } from '@navigation/types';

const MAX_AVATARES_LISTA = 5;
const MAX_MEMBROS_VISIVEL = 7;

/**
 * Detalhe do Pequeno Grupo (RF-031, RF-033).
 *
 * Suporta dois estados na mesma tela: visitante (botão "Quero Participar")
 * e membro (seção "Líder do grupo" com botão "Falar com o líder", grid de
 * membros e "Sair do Grupo"), conforme `souMembro` resolvido pelo service.
 */
export default function GrupoDetalheScreen({
  navigation,
  route,
}: GruposScreenProps<'GrupoDetalhe'>) {
  const { grupoId } = route.params;
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [solicitando, setSolicitando] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const carregar = useCallback(async () => {
    const encontrado = await getGrupoPorId(grupoId);
    setGrupo(encontrado ?? null);
  }, [grupoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function compartilhar() {
    if (!grupo) return;
    await Share.share({
      message: `${grupo.nome}\n${recorrenciaSemanal(grupo.diaSemana, grupo.horario)}\n${grupo.endereco}`,
    });
  }

  async function quererParticipar() {
    if (!grupo) return;
    setSolicitando(true);
    try {
      const rotuloLider = grupo.lideres.length > 1 ? 'Os líderes' : grupo.lideres[0]?.nome;
      await solicitarParticipacao(grupo.id);
      Alert.alert('Solicitação enviada!', `${rotuloLider} vai analisar seu pedido para participar do ${grupo.nome}.`);
    } catch (error) {
      Alert.alert('Não foi possível enviar sua solicitação', (error as Error).message);
    } finally {
      setSolicitando(false);
    }
  }

  function confirmarSaida() {
    if (!grupo) return;
    Alert.alert('Sair do grupo', `Tem certeza que deseja sair do ${grupo.nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: executarSaida },
    ]);
  }

  async function executarSaida() {
    if (!grupo) return;
    setSaindo(true);
    try {
      await sairDoGrupo(grupo.id);
      await carregar();
    } catch (error) {
      Alert.alert('Não foi possível sair do grupo', (error as Error).message);
    } finally {
      setSaindo(false);
    }
  }

  function falarComLider() {
    Alert.alert('Falar com o líder', 'Esta funcionalidade será construída em uma fase futura.');
  }

  if (!grupo) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const solicitacaoPendente = temSolicitacaoPendente(grupo.id);
  const rotuloLider = grupo.lideres.length > 1 ? 'Líderes' : 'Líder';
  const nomesLideres = grupo.lideres.map((lider) => lider.nome).join(' e ');
  const membrosVisiveis = grupo.membros.slice(0, MAX_MEMBROS_VISIVEL);
  const membrosRestantes = grupo.membros.length - membrosVisiveis.length;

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
        <ImagemComFallback uri={grupo.imagemUrl} style={styles.capa} iconSize={48}>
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
                accessibilityLabel="Compartilhar grupo"
              >
                <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <View style={styles.categoriaBadge}>
            <Text style={styles.categoriaLabel}>{grupo.categoria.toUpperCase()}</Text>
          </View>
        </ImagemComFallback>

        <View style={styles.conteudo}>
          <Text style={styles.titulo}>{grupo.nome}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>
              {rotuloLider}: {nomesLideres}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>{recorrenciaSemanal(grupo.diaSemana, grupo.horario)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>{grupo.endereco}</Text>
          </View>

          <View style={styles.equipeResumoRow}>
            <View style={styles.avataresRow}>
              {grupo.membros.slice(0, MAX_AVATARES_LISTA).map((pessoa, index) => (
                <View
                  key={pessoa.id}
                  style={[styles.avatarSobreposto, { marginLeft: index === 0 ? 0 : -12 }]}
                >
                  <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} size={36} />
                </View>
              ))}
            </View>
            <Text style={styles.equipeContagem}>
              {grupo.membros.length} {grupo.membros.length === 1 ? 'membro' : 'membros'}
            </Text>

            {!grupo.souMembro && grupo.aceitaNovosMembros && (
              <View style={styles.aceitaBadge}>
                <Text style={styles.aceitaLabel}>Aceita novos membros</Text>
              </View>
            )}
          </View>

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Sobre o grupo</Text>
          <Text style={styles.descricao}>{grupo.descricao}</Text>

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Líder do grupo</Text>
          <View style={styles.liderCard}>
            <Avatar nome={grupo.lideres[0]?.nome ?? ''} fotoUrl={grupo.lideres[0]?.fotoUrl} size={52} />
            <View style={styles.liderTextos}>
              <Text style={styles.liderNome}>{nomesLideres}</Text>
              <Text style={styles.liderDesde}>Líder desde {grupo.liderDesde}</Text>
            </View>
            {grupo.souMembro && (
              <TouchableOpacity style={styles.falarBotao} onPress={falarComLider}>
                <Ionicons name="chatbubble-outline" size={16} color={colors.accentOlive} />
                <Text style={styles.falarBotaoLabel}>Falar com o líder</Text>
              </TouchableOpacity>
            )}
          </View>

          {grupo.souMembro && grupo.membros.length > 0 && (
            <>
              <View style={styles.divisoria} />
              <Text style={styles.sectionTitle}>Membros ({grupo.membros.length})</Text>
              <View style={styles.equipeGrid}>
                {membrosVisiveis.map((pessoa) => (
                  <View key={pessoa.id} style={styles.equipeItem}>
                    <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} size={56} />
                    <Text style={styles.equipeNome} numberOfLines={1}>
                      {pessoa.nome.split(' ')[0]}
                    </Text>
                  </View>
                ))}
                {membrosRestantes > 0 && (
                  <View style={styles.equipeItem}>
                    <View style={styles.equipeMais}>
                      <Text style={styles.equipeMaisLabel}>+{membrosRestantes}</Text>
                    </View>
                  </View>
                )}
              </View>
            </>
          )}

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Localização</Text>
          {/* Mini-mapa: sem lib de mapas, o dado traz uma imagem estática. */}
          <ImagemComFallback uri={grupo.mapaUrl} style={styles.mapa} iconSize={32}>
            <View style={styles.mapaPin}>
              <Ionicons name="location" size={28} color={colors.accentOlive} />
            </View>
          </ImagemComFallback>
          <Text style={styles.endereco}>{grupo.endereco}</Text>

          {!grupo.souMembro && (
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
          {grupo.souMembro ? (
            <Button
              label="Sair do Grupo"
              variant="destrutivo"
              loading={saindo}
              onPress={confirmarSaida}
            />
          ) : (
            <Button
              label={solicitacaoPendente ? 'Solicitação enviada' : 'Quero Participar'}
              disabled={solicitacaoPendente || !grupo.aceitaNovosMembros}
              loading={solicitando}
              onPress={quererParticipar}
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
  mapa: {
    height: 180,
    marginTop: spacing.md,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapaPin: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endereco: {
    marginTop: spacing.md,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  avisoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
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
