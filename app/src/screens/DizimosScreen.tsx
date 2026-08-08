import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandBadge, Button, CardNavy } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { useContribuicao } from '@contexts/ContribuicaoContext';
import { getUsuario } from '@services/usuarioService';
import { getTotais, type TipoContribuicao } from '@services/contribuicoesService';
import { formatarMoeda } from '@utils/moeda';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { DizimosScreenProps } from '@navigation/types';

/** Grid 2x2 de tipos de contribuição (RF-040). */
const TIPOS: { chave: TipoContribuicao; label: string; icone: keyof typeof Ionicons.glyphMap }[] = [
  { chave: 'dizimo', label: 'Dízimo', icone: 'heart-outline' },
  { chave: 'oferta', label: 'Oferta', icone: 'gift-outline' },
  { chave: 'campanha', label: 'Campanha', icone: 'megaphone-outline' },
  { chave: 'missoes', label: 'Missões', icone: 'globe-outline' },
];

/**
 * Dízimos e Ofertas — seleção do tipo (RF-040).
 * O valor é definido na tela seguinte, para que o campo de digitação seja
 * a ação principal da etapa e não fique abaixo da dobra.
 */
export default function DizimosScreen({ navigation }: DizimosScreenProps<'DizimosSelecao'>) {
  const { tipo, setTipo } = useContribuicao();
  const [totalAno, setTotalAno] = useState(0);
  const [anoReferencia, setAnoReferencia] = useState(new Date().getFullYear());

  const carregar = useCallback(async () => {
    const agora = new Date();
    const usuario = await getUsuario();
    const { totalAno: total } = await getTotais(usuario.id, agora);
    setTotalAno(total);
    setAnoReferencia(agora.getFullYear());
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  function continuar() {
    // Campanha exige escolher qual antes de definir o valor (RF-040a);
    // os demais tipos vão direto para a tela de valor.
    navigation.navigate(tipo === 'campanha' ? 'SelecionarCampanha' : 'ValorContribuicao');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
        <Text style={styles.pageTitle}>Dízimos e Ofertas</Text>
        <Text style={styles.pageSubtitle}>Sua contribuição transforma vidas</Text>

        <CardNavy style={styles.resumo}>
          <Text style={styles.resumoLabel}>SUA CONTRIBUIÇÃO EM {anoReferencia}</Text>
          <Text style={styles.resumoValor}>{formatarMoeda(totalAno)}</Text>
          <TouchableOpacity
            style={styles.resumoLink}
            onPress={() => navigation.navigate('Historico')}
          >
            <Text style={styles.resumoLinkText}>Ver histórico completo</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.accentGold} />
          </TouchableOpacity>
        </CardNavy>

        <Text style={styles.sectionTitle}>Tipo de contribuição</Text>
        <View style={styles.tiposGrid}>
          {TIPOS.map((item) => {
            const selecionado = tipo === item.chave;
            return (
              <TouchableOpacity
                key={item.chave}
                style={[styles.tipoCard, selecionado && styles.tipoCardSelecionado]}
                activeOpacity={0.85}
                onPress={() => setTipo(item.chave)}
                accessibilityRole="radio"
                accessibilityState={{ selected: selecionado }}
              >
                {selecionado && (
                  <View style={styles.tipoCheck}>
                    <Ionicons name="checkmark" size={14} color={colors.white} />
                  </View>
                )}
                <View style={styles.tipoIcone}>
                  <Ionicons name={item.icone} size={26} color={colors.accentOlive} />
                </View>
                <Text style={styles.tipoLabel}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Rodapé fixo: a ação principal não depende de rolagem para aparecer. */}
      <View style={styles.footer}>
        <Button label="Continuar" onPress={continuar} />
      </View>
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
    paddingBottom: spacing.lg,
  },
  pageTitle: {
    marginTop: spacing.md,
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pageSubtitle: {
    marginTop: spacing.xs,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  resumo: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  resumoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  resumoValor: {
    fontSize: fontSize['3xl'] + 6,
    fontWeight: '800',
    color: colors.white,
  },
  resumoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: spacing.sm,
  },
  resumoLinkText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accentGold,
  },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  tiposGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  tipoCard: {
    // Duas colunas: metade da largura menos metade do gap.
    width: '47.5%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.transparent,
    backgroundColor: colors.surfaceCard,
  },
  tipoCardSelecionado: {
    borderColor: colors.accentOlive,
    backgroundColor: colors.bgPrimary,
  },
  tipoCheck: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipoIcone: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipoLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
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
