import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Share,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  BackButton,
  BotaoFavorito,
  Button,
  CorpoEstudo,
  ImagemComFallback,
  ProgressBar,
} from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getPregacaoPorId,
  alternarFavorito,
  marcarComoConcluido,
  type Pregacao,
} from '@services/estudosService';
import { dataLongaPorExtenso, duracao } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ConteudosScreenProps } from '@navigation/types';

/**
 * Detalhe da Pregação (RF-052) — uma tela para as duas versões.
 *
 * O texto é o conteúdo principal; quando há vídeo, o player entra no topo
 * como complemento opcional, sem substituir a leitura.
 */
export default function PregacaoDetalheScreen({
  navigation,
  route,
}: ConteudosScreenProps<'PregacaoDetalhe'>) {
  const { pregacaoId } = route.params;
  const [pregacao, setPregacao] = useState<Pregacao | null>(null);

  const carregar = useCallback(async () => {
    const encontrada = await getPregacaoPorId(pregacaoId);
    setPregacao(encontrada ?? null);
  }, [pregacaoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function favoritar() {
    if (!pregacao) return;
    const novo = await alternarFavorito('pregacao', pregacao.id);
    setPregacao({ ...pregacao, favorito: novo });
  }

  async function marcarLida() {
    if (!pregacao) return;
    const novo = await marcarComoConcluido('pregacao', pregacao.id);
    setPregacao({ ...pregacao, lida: novo });
  }

  async function compartilhar() {
    if (!pregacao) return;
    await Share.share({
      message: `${pregacao.titulo}\n${pregacao.pregador?.nomeCompleto ?? ''}\nBaseado em ${pregacao.passagemBase}`,
    });
  }

  if (!pregacao) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const temVideo = Boolean(pregacao.videoUrl);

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
        {temVideo ? (
          <>
            <ImagemComFallback uri={pregacao.thumbnailUrl} style={styles.player} iconSize={44}>
              {/* O padding fica no View interno: o SafeAreaView nativo do RN
                  pode ignorar paddingHorizontal aplicado diretamente nele no iOS. */}
              <SafeAreaView>
                <View style={styles.playerHeader}>
                  <TouchableOpacity
                    style={styles.playerBotao}
                    onPress={() => navigation.goBack()}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                  >
                    <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>
              </SafeAreaView>

              <View style={styles.playPrincipal}>
                <Ionicons name="play" size={34} color={colors.accentDark} />
              </View>

              <View style={styles.duracaoBadge}>
                <Text style={styles.duracaoLabel}>
                  {duracao(pregacao.videoDuracaoSegundos ?? 0)}
                </Text>
              </View>
            </ImagemComFallback>

            {/* Progresso de reprodução, como no protótipo */}
            <View style={styles.progressoVideo}>
              <ProgressBar progresso={0.2} altura={5} />
              <View style={styles.tempoRow}>
                <Text style={styles.tempo}>
                  {duracao(Math.round((pregacao.videoDuracaoSegundos ?? 0) * 0.2))}
                </Text>
                <Text style={styles.tempo}>{duracao(pregacao.videoDuracaoSegundos ?? 0)}</Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.topoSemVideo}>
            <BackButton onPress={() => navigation.goBack()} />
            <View style={styles.topoAcoes}>
              <BotaoFavorito favorito={pregacao.favorito} onPress={favoritar} variant="circulo" />
              <TouchableOpacity
                style={styles.acaoCirculo}
                onPress={compartilhar}
                accessibilityRole="button"
                accessibilityLabel="Compartilhar pregação"
              >
                <Ionicons name="share-outline" size={20} color={colors.accentOlive} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.conteudo}>
          <View style={styles.tituloRow}>
            <Text style={styles.titulo}>{pregacao.titulo}</Text>
            {/* Com vídeo, o header fica sobre o player: as ações vêm para cá. */}
            {temVideo && (
              <View style={styles.topoAcoes}>
                <BotaoFavorito favorito={pregacao.favorito} onPress={favoritar} />
                <TouchableOpacity
                  onPress={compartilhar}
                  accessibilityRole="button"
                  accessibilityLabel="Compartilhar pregação"
                >
                  <Ionicons name="share-outline" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.pregadorRow}>
            <Avatar
              nome={pregacao.pregador?.nome ?? '?'}
              fotoUrl={pregacao.pregador?.fotoUrl}
              size={48}
            />
            <View style={styles.pregadorTexts}>
              <Text style={styles.pregadorNome}>
                {pregacao.pregador?.nomeCompleto ?? 'Pregador'}
              </Text>
              <Text style={styles.pregadorMeta}>
                {dataLongaPorExtenso(pregacao.dataPregacao)} • {pregacao.contexto}
              </Text>
            </View>
          </View>

          <View style={styles.tagsRow}>
            {pregacao.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagLabel}>{tag}</Text>
              </View>
            ))}
            <View style={styles.tag}>
              <Text style={styles.tagLabel}>{pregacao.tempoLeituraMin} min de leitura</Text>
            </View>
          </View>

          <Text style={styles.secaoTitulo}>Passagens utilizadas</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.passagensRow}
          >
            {pregacao.passagens.map((passagem) => (
              <View key={passagem} style={styles.passagemCard}>
                <Ionicons name="book-outline" size={18} color={colors.accentOlive} />
                <Text style={styles.passagemLabel}>{passagem}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.divisoria} />

          <CorpoEstudo blocos={pregacao.corpo} />

          <View style={styles.refletirCard}>
            <Text style={styles.refletirTitulo}>Para refletir</Text>
            <Text style={styles.refletirTexto}>{pregacao.paraRefletir}</Text>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.footerSafe}>
        <View style={styles.footer}>
          <Button
            label={pregacao.lida ? 'Lida' : 'Marcar como Lida'}
            variant={pregacao.lida ? 'secondary' : 'primary'}
            icon="checkmark-circle-outline"
            iconPosition="esquerda"
            onPress={marcarLida}
          />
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
  player: {
    height: 240,
    justifyContent: 'space-between',
  },
  playerHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  playerBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPrincipal: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -38,
    width: 76,
    height: 76,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  duracaoBadge: {
    alignSelf: 'flex-end',
    margin: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(6, 17, 32, 0.8)',
  },
  duracaoLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.white,
  },
  progressoVideo: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  tempoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tempo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  topoSemVideo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['2xl'],
  },
  topoAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  acaoCirculo: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  titulo: {
    flex: 1,
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pregadorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pregadorTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  pregadorNome: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pregadorMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  tagLabel: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  secaoTitulo: {
    marginTop: spacing.md,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  passagensRow: {
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  passagemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.iconBg,
  },
  passagemLabel: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  divisoria: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  refletirCard: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceCard,
    borderLeftWidth: 4,
    borderLeftColor: colors.accentOlive,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  refletirTitulo: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  refletirTexto: {
    fontSize: fontSize.md,
    fontStyle: 'italic',
    color: colors.textSecondary,
    lineHeight: 26,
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
