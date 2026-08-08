import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { ProgressBar } from './ProgressBar';
import { BotaoFavorito } from './BotaoFavorito';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { Devocional, Serie } from '@services/estudosService';

interface EstudosAbaDevocionaisProps {
  destaque: Devocional | null;
  series: Serie[];
  recentes: Devocional[];
  onAbrirDevocional: (id: string) => void;
  onAbrirSerie: (id: string) => void;
  onVerTodasSeries: () => void;
  onAlternarFavorito: (id: string) => void;
}

/** Aba "Devocionais" (RF-050). */
export function EstudosAbaDevocionais({
  destaque,
  series,
  recentes,
  onAbrirDevocional,
  onAbrirSerie,
  onVerTodasSeries,
  onAlternarFavorito,
}: EstudosAbaDevocionaisProps) {
  return (
    <View style={styles.container}>
      {destaque && (
        <TouchableOpacity activeOpacity={0.9} onPress={() => onAbrirDevocional(destaque.id)}>
          <ImagemComFallback uri={destaque.imagemUrl} style={styles.destaque} iconSize={40}>
            <View style={styles.destaqueVeu} />
            <View style={styles.destaqueConteudo}>
              <Text style={styles.destaqueLabel}>DEVOCIONAL DE HOJE</Text>
              <Text style={styles.destaqueTitulo}>{destaque.titulo}</Text>
              <View style={styles.destaqueCitacaoRow}>
                <Text style={styles.destaqueAspas}>“</Text>
                <Text style={styles.destaqueCitacao} numberOfLines={4}>
                  {destaque.versiculoTexto}
                </Text>
              </View>
              <View style={styles.destaqueRodape}>
                <Text style={styles.destaqueReferencia}>{destaque.versiculoReferencia}</Text>
                {/* Áudio complementar do devocional (RF-050) */}
                <View style={styles.destaqueAudio}>
                  <Ionicons name="headset-outline" size={22} color={colors.accentGold} />
                </View>
              </View>
            </View>
          </ImagemComFallback>
        </TouchableOpacity>
      )}

      <View style={styles.secaoHeader}>
        <Text style={styles.secaoTitulo}>Séries em Destaque</Text>
        <TouchableOpacity onPress={onVerTodasSeries}>
          <Text style={styles.verTodas}>Ver todas</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.seriesRow}
      >
        {series.map((serie) => (
          <TouchableOpacity
            key={serie.id}
            style={styles.serieCard}
            activeOpacity={0.85}
            onPress={() => onAbrirSerie(serie.id)}
          >
            <ImagemComFallback uri={serie.imagemUrl} style={styles.serieImagem} iconSize={28} />
            <View style={styles.serieTexts}>
              <Text style={styles.serieTitulo} numberOfLines={1}>
                {serie.titulo}
              </Text>
              <Text style={styles.serieProgressoTexto}>
                {serie.capitulosConcluidos} de {serie.totalCapitulos} capítulos
              </Text>
              <ProgressBar progresso={serie.progresso} altura={6} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.secaoTituloSolo}>Estudos Recentes</Text>
      <View style={styles.listaCard}>
        {recentes.map((devocional, index) => (
          <View
            key={devocional.id}
            style={[styles.item, index < recentes.length - 1 && styles.itemComDivisoria]}
          >
            <TouchableOpacity
              style={styles.itemToque}
              activeOpacity={0.7}
              onPress={() => onAbrirDevocional(devocional.id)}
            >
              <View style={styles.itemIcone}>
                <Ionicons name="book-outline" size={22} color={colors.accentOlive} />
              </View>
              <View style={styles.itemTexts}>
                <Text style={styles.itemTitulo} numberOfLines={1}>
                  {devocional.titulo}
                </Text>
                <View style={styles.itemMetaRow}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.itemMeta}>
                    {devocional.tempoLeituraMin} min de leitura • {devocional.categoria}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            <BotaoFavorito
              favorito={devocional.favorito}
              onPress={() => onAlternarFavorito(devocional.id)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
  },
  destaque: {
    borderRadius: radius.xl,
    minHeight: 240,
    justifyContent: 'center',
  },
  destaqueVeu: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 17, 32, 0.86)',
  },
  destaqueConteudo: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  destaqueLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.accentGold,
  },
  destaqueTitulo: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.white,
  },
  destaqueCitacaoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  destaqueAspas: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.accentGold,
    lineHeight: 30,
  },
  destaqueCitacao: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.white,
    lineHeight: 26,
  },
  destaqueRodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  destaqueReferencia: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accentGold,
  },
  destaqueAudio: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  secaoTitulo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  secaoTituloSolo: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  verTodas: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  seriesRow: {
    gap: spacing.lg,
    paddingRight: spacing.xl,
  },
  serieCard: {
    width: 200,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  serieImagem: {
    height: 120,
  },
  serieTexts: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  serieTitulo: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  serieProgressoTexto: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  listaCard: {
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
  itemToque: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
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
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemMeta: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
