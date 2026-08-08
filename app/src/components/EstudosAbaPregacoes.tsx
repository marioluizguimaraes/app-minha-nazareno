import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';
import { Chip } from './Chip';
import { BotaoFavorito } from './BotaoFavorito';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { dataPorExtensoCurta } from '@utils/data';
import type { OrdenacaoPregacao, Pregacao } from '@services/estudosService';

const ORDENACOES: { chave: OrdenacaoPregacao; label: string }[] = [
  { chave: 'recentes', label: 'Mais recentes' },
  { chave: 'pregador', label: 'Pregador' },
  { chave: 'serie', label: 'Série' },
  { chave: 'data', label: 'Data' },
];

interface EstudosAbaPregacoesProps {
  pregacoes: Pregacao[];
  busca: string;
  onBuscar: (texto: string) => void;
  ordenacao: OrdenacaoPregacao;
  onOrdenar: (ordenacao: OrdenacaoPregacao) => void;
  onAbrir: (id: string) => void;
  onAlternarFavorito: (id: string) => void;
}

/**
 * Aba "Pregações" (RF-052).
 * Listagem texto-primeiro: o ícone é de documento e o badge "Vídeo" aparece
 * apenas nos itens que têm vídeo anexado — é exceção, não regra.
 */
export function EstudosAbaPregacoes({
  pregacoes,
  busca,
  onBuscar,
  ordenacao,
  onOrdenar,
  onAbrir,
  onAlternarFavorito,
}: EstudosAbaPregacoesProps) {
  return (
    <View style={styles.container}>
      <View style={styles.buscaRow}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.buscaInput}
          placeholder="Buscar por título ou pregador"
          placeholderTextColor={colors.textSecondary}
          value={busca}
          onChangeText={onBuscar}
          autoCapitalize="none"
        />
        {busca.length > 0 && (
          <TouchableOpacity onPress={() => onBuscar('')} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.ordenacoesRow}
      >
        {ORDENACOES.map((item) => (
          <Chip
            key={item.chave}
            label={item.label}
            ativo={ordenacao === item.chave}
            onPress={() => onOrdenar(item.chave)}
          />
        ))}
      </ScrollView>

      {pregacoes.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.vazioText}>Nenhuma pregação encontrada.</Text>
        </View>
      ) : (
        <View style={styles.lista}>
          {pregacoes.map((pregacao) => (
            <View key={pregacao.id} style={styles.card}>
              <TouchableOpacity
                style={styles.cardToque}
                activeOpacity={0.8}
                onPress={() => onAbrir(pregacao.id)}
              >
                <View style={styles.docIcone}>
                  <Ionicons name="document-text-outline" size={26} color={colors.accentOlive} />
                </View>

                <View style={styles.texts}>
                  <View style={styles.tituloRow}>
                    <Text style={styles.titulo} numberOfLines={2}>
                      {pregacao.titulo}
                    </Text>
                    {pregacao.videoUrl && (
                      <View style={styles.videoBadge}>
                        <Ionicons name="play-circle" size={14} color={colors.categoriaCultoText} />
                        <Text style={styles.videoLabel}>Vídeo</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.pregadorRow}>
                    <Avatar
                      nome={pregacao.pregador?.nome ?? '?'}
                      fotoUrl={pregacao.pregador?.fotoUrl}
                      size={28}
                    />
                    <Text style={styles.pregadorNome} numberOfLines={1}>
                      {pregacao.pregador?.nomeCompleto ?? 'Pregador'} •{' '}
                      {dataPorExtensoCurta(pregacao.dataPregacao)}
                    </Text>
                  </View>

                  <View style={styles.passagemRow}>
                    <Ionicons name="book-outline" size={16} color={colors.textSecondary} />
                    <Text style={styles.passagemText} numberOfLines={1}>
                      Baseado em {pregacao.passagemBase}
                    </Text>
                  </View>

                  <View style={styles.tagsRow}>
                    {pregacao.tags.map((tag) => (
                      <View key={tag} style={styles.tag}>
                        <Text style={styles.tagLabel}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </TouchableOpacity>

              <BotaoFavorito
                favorito={pregacao.favorito}
                onPress={() => onAlternarFavorito(pregacao.id)}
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
  buscaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 54,
  },
  buscaInput: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  ordenacoesRow: {
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  lista: {
    gap: spacing.lg,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardToque: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.lg,
  },
  docIcone: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: spacing.sm,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titulo: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  videoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.categoriaCultoBg,
  },
  videoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.categoriaCultoText,
  },
  pregadorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pregadorNome: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  passagemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  passagemText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  tagLabel: {
    fontSize: fontSize.xs,
    color: colors.textPrimary,
  },
  favorito: {
    paddingTop: spacing.xs,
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
