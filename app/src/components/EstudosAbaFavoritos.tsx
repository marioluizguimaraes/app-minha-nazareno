import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagemComFallback } from './ImagemComFallback';
import { ProgressBar } from './ProgressBar';
import { Chip } from './Chip';
import { BotaoFavorito } from './BotaoFavorito';
import { Avatar } from './Avatar';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { dataPorExtensoCurta } from '@utils/data';
import type { ItemFavorito, TipoConteudo } from '@services/estudosService';

const FILTROS: { chave: TipoConteudo | null; label: string }[] = [
  { chave: null, label: 'Todos' },
  { chave: 'devocional', label: 'Devocionais' },
  { chave: 'serie', label: 'Séries' },
  { chave: 'pregacao', label: 'Pregações' },
];

const ROTULOS_TIPO: Record<TipoConteudo, string> = {
  devocional: 'Devocional',
  serie: 'Série',
  pregacao: 'Pregação',
};

interface EstudosAbaFavoritosProps {
  itens: ItemFavorito[];
  filtro: TipoConteudo | null;
  onFiltrar: (filtro: TipoConteudo | null) => void;
  onAbrir: (favorito: ItemFavorito) => void;
  onAlternarFavorito: (tipo: TipoConteudo, id: string) => void;
}

/**
 * Aba "Favoritos" (RF-054).
 * Lista mista: cada item traz o badge do seu tipo e a informação
 * característica dele (tempo de leitura, progresso da série, pregador).
 */
export function EstudosAbaFavoritos({
  itens,
  filtro,
  onFiltrar,
  onAbrir,
  onAlternarFavorito,
}: EstudosAbaFavoritosProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtrosRow}
      >
        {FILTROS.map((item) => (
          <Chip
            key={item.chave ?? 'todos'}
            label={item.label}
            ativo={filtro === item.chave}
            onPress={() => onFiltrar(item.chave)}
          />
        ))}
      </ScrollView>

      {itens.length === 0 ? (
        <View style={styles.vazio}>
          <Ionicons name="heart-outline" size={32} color={colors.textSecondary} />
          <Text style={styles.vazioText}>
            Você ainda não favoritou nenhum conteúdo. Toque no coração para salvar.
          </Text>
        </View>
      ) : (
        <View style={styles.lista}>
          {itens.map((favorito) => (
            <View key={`${favorito.tipo}-${favorito.item.id}`} style={styles.card}>
              <TouchableOpacity
                style={styles.cardToque}
                activeOpacity={0.8}
                onPress={() => onAbrir(favorito)}
              >
                {favorito.tipo === 'serie' ? (
                  <ImagemComFallback
                    uri={favorito.item.imagemUrl}
                    style={styles.miniatura}
                    iconSize={22}
                  />
                ) : (
                  <View style={styles.icone}>
                    <Ionicons
                      name={
                        favorito.tipo === 'devocional' ? 'book-outline' : 'document-text-outline'
                      }
                      size={26}
                      color={colors.accentOlive}
                    />
                  </View>
                )}

                <View style={styles.texts}>
                  <View style={styles.tipoBadge}>
                    <Text style={styles.tipoLabel}>{ROTULOS_TIPO[favorito.tipo]}</Text>
                  </View>

                  <Text style={styles.titulo} numberOfLines={2}>
                    {favorito.item.titulo}
                  </Text>

                  {favorito.tipo === 'devocional' && (
                    <View style={styles.metaRow}>
                      <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                      <Text style={styles.meta}>
                        {favorito.item.tempoLeituraMin} min de leitura
                      </Text>
                    </View>
                  )}

                  {favorito.tipo === 'serie' && (
                    <>
                      <Text style={styles.meta}>
                        {favorito.item.capitulosConcluidos} de {favorito.item.totalCapitulos}{' '}
                        capítulos
                      </Text>
                      <ProgressBar progresso={favorito.item.progresso} altura={6} />
                    </>
                  )}

                  {favorito.tipo === 'pregacao' && (
                    <View style={styles.metaRow}>
                      <Avatar
                        nome={favorito.item.pregador?.nome ?? '?'}
                        fotoUrl={favorito.item.pregador?.fotoUrl}
                        size={24}
                      />
                      <Text style={styles.meta} numberOfLines={1}>
                        {favorito.item.pregador?.nomeCompleto ?? 'Pregador'} •{' '}
                        {dataPorExtensoCurta(favorito.item.dataPregacao)}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>

              <BotaoFavorito
                favorito
                onPress={() => onAlternarFavorito(favorito.tipo, favorito.item.id)}
                style={styles.favorito}
              />
            </View>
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
  lista: {
    gap: spacing.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardToque: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  miniatura: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
  },
  icone: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: spacing.sm,
  },
  tipoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  tipoLabel: {
    fontSize: fontSize.xs,
    color: colors.textPrimary,
  },
  titulo: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  favorito: {
    alignSelf: 'center',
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
});
