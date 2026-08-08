import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { ProgressBar } from './ProgressBar';
import { Chip } from './Chip';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { Serie } from '@services/estudosService';

export type FiltroSerie = 'todas' | 'emAndamento' | 'concluida' | 'naoIniciada';

const FILTROS: { chave: FiltroSerie; label: string }[] = [
  { chave: 'todas', label: 'Todas' },
  { chave: 'emAndamento', label: 'Em andamento' },
  { chave: 'concluida', label: 'Concluídas' },
  { chave: 'naoIniciada', label: 'Não iniciadas' },
];

interface EstudosAbaSeriesProps {
  series: Serie[];
  filtro: FiltroSerie;
  onFiltrar: (filtro: FiltroSerie) => void;
  onAbrirSerie: (id: string) => void;
}

/** Aba "Séries de Estudo" — grid 2x2 com status e progresso (RF-050a). */
export function EstudosAbaSeries({
  series,
  filtro,
  onFiltrar,
  onAbrirSerie,
}: EstudosAbaSeriesProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtrosRow}
      >
        {FILTROS.map((item) => (
          <Chip
            key={item.chave}
            label={item.label}
            ativo={filtro === item.chave}
            onPress={() => onFiltrar(item.chave)}
          />
        ))}
      </ScrollView>

      {series.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.vazioText}>Nenhuma série neste filtro.</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {series.map((serie) => (
            <TouchableOpacity
              key={serie.id}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => onAbrirSerie(serie.id)}
            >
              <ImagemComFallback uri={serie.imagemUrl} style={styles.imagem} iconSize={28}>
                {/* Selo de status no canto: cadeado ou check (RF-050a) */}
                {serie.status !== 'emAndamento' && (
                  <View
                    style={[
                      styles.selo,
                      serie.status === 'concluida' ? styles.seloConcluida : styles.seloBloqueada,
                    ]}
                  >
                    <Ionicons
                      name={serie.status === 'concluida' ? 'checkmark' : 'lock-closed'}
                      size={16}
                      color={serie.status === 'concluida' ? colors.white : colors.textPrimary}
                    />
                  </View>
                )}
              </ImagemComFallback>

              <View style={styles.texts}>
                <Text style={styles.titulo} numberOfLines={1}>
                  {serie.titulo}
                </Text>
                <Text style={styles.subtitulo}>{serie.totalCapitulos} capítulos</Text>
                <ProgressBar progresso={serie.progresso} altura={6} />
                <Text style={styles.status}>
                  {serie.status === 'naoIniciada'
                    ? 'Não iniciada'
                    : serie.status === 'concluida'
                      ? 'Concluída ✓'
                      : `${serie.capitulosConcluidos} de ${serie.totalCapitulos} capítulos`}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
  },
  filtrosRow: {
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  card: {
    // Duas colunas: metade da largura menos metade do gap.
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  imagem: {
    height: 118,
    alignItems: 'flex-end',
    padding: spacing.md,
  },
  selo: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seloConcluida: {
    backgroundColor: colors.accentOlive,
  },
  seloBloqueada: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  texts: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  titulo: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitulo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  status: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  vazio: {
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
