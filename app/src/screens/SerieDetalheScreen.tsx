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
import { BotaoFavorito, Button, ImagemComFallback, ProgressBar } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getSeriePorId,
  concluirCapitulo,
  alternarFavorito,
  type Capitulo,
  type Serie,
} from '@services/estudosService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ConteudosScreenProps } from '@navigation/types';

/** Detalhe da Série de Estudo (RF-050a). */
export default function SerieDetalheScreen({
  navigation,
  route,
}: ConteudosScreenProps<'SerieDetalhe'>) {
  const { serieId } = route.params;
  const [serie, setSerie] = useState<Serie | null>(null);

  const carregar = useCallback(async () => {
    const encontrada = await getSeriePorId(serieId);
    setSerie(encontrada ?? null);
  }, [serieId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function favoritar() {
    if (!serie) return;
    await alternarFavorito('serie', serie.id);
    await carregar();
  }

  /** Concluir o capítulo atual libera o próximo (RF-050a). */
  async function abrirCapitulo(capitulo: Capitulo) {
    if (!serie || capitulo.estado === 'bloqueado') return;
    const atualizada = await concluirCapitulo(serie.id, capitulo.numero);
    setSerie(atualizada);
  }

  async function compartilhar() {
    if (!serie) return;
    await Share.share({ message: `${serie.titulo}\n${serie.descricao}` });
  }

  if (!serie) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const proximoCapitulo = serie.capitulos.find((capitulo) => capitulo.estado === 'atual');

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
        <ImagemComFallback uri={serie.imagemUrl} style={styles.capa} iconSize={48}>
          <View style={styles.capaVeu} />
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
              <View style={styles.capaAcoes}>
                <BotaoFavorito favorito={serie.favorito} onPress={favoritar} variant="circulo" />
                <TouchableOpacity
                  style={styles.capaBotao}
                  onPress={compartilhar}
                  accessibilityRole="button"
                  accessibilityLabel="Compartilhar série"
                >
                  <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          <View style={styles.capaTexts}>
            <Text style={styles.capaLabel}>SÉRIE DE ESTUDO</Text>
            <Text style={styles.capaTitulo}>{serie.titulo}</Text>
          </View>
        </ImagemComFallback>

        <View style={styles.conteudo}>
          <Text style={styles.descricao}>{serie.descricao}</Text>

          <View style={styles.progressoRow}>
            <Text style={styles.progressoTexto}>
              {serie.capitulosConcluidos} de {serie.totalCapitulos} capítulos concluídos
            </Text>
            <Text style={styles.progressoPercentual}>{Math.round(serie.progresso * 100)}%</Text>
          </View>
          <ProgressBar progresso={serie.progresso} />

          {proximoCapitulo && (
            <View style={styles.continuar}>
              <Button
                label={`Continuar Capítulo ${proximoCapitulo.numero}`}
                icon="play-circle-outline"
                iconPosition="esquerda"
                onPress={() => abrirCapitulo(proximoCapitulo)}
              />
            </View>
          )}

          <Text style={styles.secaoTitulo}>Capítulos</Text>
          <View style={styles.listaCard}>
            {serie.capitulos.map((capitulo, index) => {
              const bloqueado = capitulo.estado === 'bloqueado';
              const concluido = capitulo.estado === 'concluido';
              const atual = capitulo.estado === 'atual';

              return (
                <TouchableOpacity
                  key={capitulo.numero}
                  style={[
                    styles.capituloRow,
                    index < serie.capitulos.length - 1 && styles.capituloComDivisoria,
                  ]}
                  activeOpacity={bloqueado ? 1 : 0.7}
                  disabled={bloqueado}
                  onPress={() => abrirCapitulo(capitulo)}
                  accessibilityState={{ disabled: bloqueado }}
                >
                  <View
                    style={[
                      styles.capituloMarcador,
                      concluido && styles.marcadorConcluido,
                      atual && styles.marcadorAtual,
                      bloqueado && styles.marcadorBloqueado,
                    ]}
                  >
                    {concluido ? (
                      <Ionicons name="checkmark" size={20} color={colors.white} />
                    ) : (
                      <Text
                        style={[
                          styles.capituloNumero,
                          atual && styles.numeroAtual,
                          bloqueado && styles.numeroBloqueado,
                        ]}
                      >
                        {capitulo.numero}
                      </Text>
                    )}
                  </View>

                  <View style={styles.capituloTexts}>
                    <Text
                      style={[
                        styles.capituloTitulo,
                        atual && styles.capituloTituloAtual,
                        bloqueado && styles.capituloTituloBloqueado,
                      ]}
                      numberOfLines={1}
                    >
                      Capítulo {capitulo.numero}: {capitulo.titulo}
                    </Text>
                    {atual && <ProgressBar progresso={0.45} altura={5} />}
                  </View>

                  <Text style={styles.capituloTempo}>{capitulo.tempoLeituraMin} min</Text>

                  {bloqueado ? (
                    <Ionicons name="lock-closed" size={18} color={colors.textSecondary} />
                  ) : atual ? (
                    <Ionicons name="chevron-forward" size={20} color={colors.accentOlive} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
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
    height: 300,
    justifyContent: 'space-between',
  },
  capaVeu: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 17, 32, 0.35)',
  },
  capaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  capaAcoes: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  capaBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  capaTexts: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
    gap: spacing.xs,
  },
  capaLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.accentGold,
  },
  capaTitulo: {
    fontSize: fontSize['3xl'] + 4,
    fontWeight: '800',
    color: colors.white,
  },
  conteudo: {
    marginTop: -spacing.xl,
    backgroundColor: colors.bgPrimary,
    borderTopLeftRadius: radius.xl + spacing.sm,
    borderTopRightRadius: radius.xl + spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  descricao: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  progressoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  progressoTexto: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  progressoPercentual: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  continuar: {
    marginTop: spacing.xl,
  },
  secaoTitulo: {
    marginTop: spacing['2xl'],
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  listaCard: {
    marginTop: spacing.md,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
  },
  capituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  capituloComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  capituloMarcador: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcadorConcluido: {
    backgroundColor: colors.accentOlive,
  },
  marcadorAtual: {
    borderWidth: 2,
    borderColor: colors.accentOlive,
  },
  marcadorBloqueado: {
    backgroundColor: colors.iconBg,
  },
  capituloNumero: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  numeroAtual: {
    color: colors.accentOlive,
  },
  numeroBloqueado: {
    color: colors.textSecondary,
  },
  capituloTexts: {
    flex: 1,
    gap: spacing.sm,
  },
  capituloTitulo: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  capituloTituloAtual: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  capituloTituloBloqueado: {
    color: colors.textSecondary,
    opacity: 0.7,
  },
  capituloTempo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
