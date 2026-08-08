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
import { BackButton, BotaoFavorito, Button, CorpoEstudo, ProgressBar } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getDevocionalPorId,
  alternarFavorito,
  marcarComoConcluido,
  type Devocional,
} from '@services/estudosService';
import { dataLongaPorExtenso, duracao } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { ConteudosScreenProps } from '@navigation/types';

/** Detalhe do Devocional (RF-051). */
export default function DevocionalDetalheScreen({
  navigation,
  route,
}: ConteudosScreenProps<'DevocionalDetalhe'>) {
  const { devocionalId } = route.params;
  const [devocional, setDevocional] = useState<Devocional | null>(null);

  const carregar = useCallback(async () => {
    const encontrado = await getDevocionalPorId(devocionalId);
    setDevocional(encontrado ?? null);
  }, [devocionalId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function favoritar() {
    if (!devocional) return;
    const novo = await alternarFavorito('devocional', devocional.id);
    setDevocional({ ...devocional, favorito: novo });
  }

  async function concluir() {
    if (!devocional) return;
    const novo = await marcarComoConcluido('devocional', devocional.id);
    setDevocional({ ...devocional, concluido: novo });
  }

  async function compartilhar() {
    if (!devocional) return;
    await Share.share({
      message: `${devocional.titulo}\n\n“${devocional.versiculoTexto}”\n${devocional.versiculoReferencia}`,
    });
  }

  if (!devocional) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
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
        <View style={styles.topo}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.topoAcoes}>
            <BotaoFavorito favorito={devocional.favorito} onPress={favoritar} variant="circulo" />
            <TouchableOpacity
              style={styles.acaoCirculo}
              onPress={compartilhar}
              accessibilityRole="button"
              accessibilityLabel="Compartilhar devocional"
            >
              <Ionicons name="share-outline" size={20} color={colors.accentOlive} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.categoriaBadge}>
          <Text style={styles.categoriaLabel}>{devocional.categoria}</Text>
        </View>

        <Text style={styles.titulo}>{devocional.titulo}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.meta}>{devocional.tempoLeituraMin} min de leitura</Text>
          <Text style={styles.metaSeparador}>|</Text>
          <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.meta}>
            Devocional de {dataLongaPorExtenso(devocional.dataPublicacao)}
          </Text>
        </View>

        {/* Player de áudio complementar (RF-051). Sem arquivo real ainda,
            o card apresenta o estado inicial da reprodução. */}
        <View style={styles.audioCard}>
          <Ionicons name="headset-outline" size={28} color={colors.accentGold} />
          <View style={styles.audioTexts}>
            <Text style={styles.audioTitulo}>Ouvir versão em áudio</Text>
            <Text style={styles.audioDuracao}>{duracao(devocional.audioDuracaoSegundos)}</Text>
          </View>
          <TouchableOpacity
            style={styles.audioPlay}
            accessibilityRole="button"
            accessibilityLabel="Reproduzir áudio"
          >
            <Ionicons name="play" size={22} color={colors.accentDark} />
          </TouchableOpacity>
        </View>
        <ProgressBar progresso={0.08} variant="sobreNavy" altura={5} style={styles.audioBarra} />

        <View style={styles.versiculo}>
          <Text style={styles.versiculoAspas}>“</Text>
          <Text style={styles.versiculoTexto}>“{devocional.versiculoTexto}”</Text>
          <Text style={styles.versiculoReferencia}>{devocional.versiculoReferencia}</Text>
        </View>

        <CorpoEstudo blocos={devocional.corpo} />

        <Text style={styles.refletirTitulo}>Para refletir</Text>
        <View style={styles.refletirCard}>
          <Text style={styles.refletirTexto}>{devocional.paraRefletir}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={devocional.concluido ? 'Concluído' : 'Marcar como Concluído'}
          variant={devocional.concluido ? 'secondary' : 'primary'}
          icon="checkmark-circle-outline"
          iconPosition="esquerda"
          onPress={concluir}
        />
      </View>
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
    gap: spacing.lg,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topoAcoes: {
    flexDirection: 'row',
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
  categoriaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.iconBg,
  },
  categoriaLabel: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  titulo: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  metaSeparador: {
    fontSize: fontSize.sm,
    color: colors.border,
    marginHorizontal: spacing.xs,
  },
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.accentDark,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
  },
  audioTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  audioTitulo: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.white,
  },
  audioDuracao: {
    fontSize: fontSize.sm,
    color: colors.white,
    opacity: 0.75,
  },
  audioPlay: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBarra: {
    marginTop: -spacing.lg,
    marginBottom: spacing.md,
  },
  versiculo: {
    backgroundColor: colors.iconBg,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  versiculoAspas: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.accentOlive,
    lineHeight: 34,
  },
  versiculoTexto: {
    fontSize: fontSize.md,
    fontStyle: 'italic',
    color: colors.textPrimary,
    lineHeight: 28,
    textAlign: 'center',
  },
  versiculoReferencia: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.accentOlive,
    textAlign: 'center',
  },
  refletirTitulo: {
    marginTop: spacing.md,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  refletirCard: {
    backgroundColor: colors.surfaceCard,
    borderLeftWidth: 4,
    borderLeftColor: colors.accentOlive,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  refletirTexto: {
    fontSize: fontSize.md,
    fontStyle: 'italic',
    color: colors.textSecondary,
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.bgPrimary,
  },
});
