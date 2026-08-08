import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BackButton,
  BrandBadge,
  Button,
  CampoValor,
  CardNavy,
  Chip,
  ImagemComFallback,
  ProgressBar,
} from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { useContribuicao } from '@contexts/ContribuicaoContext';
import { formatarMoeda } from '@utils/moeda';
import type { DizimosScreenProps } from '@navigation/types';

const ROTULOS_TIPO = {
  dizimo: 'Dízimo',
  oferta: 'Oferta',
  campanha: 'Campanha',
  missoes: 'Missões',
};

const ICONES_TIPO = {
  dizimo: 'heart-outline',
  oferta: 'gift-outline',
  campanha: 'megaphone-outline',
  missoes: 'globe-outline',
} as const;

/** Valores rápidos padrão, quando não há campanha ditando os sugeridos (RF-041). */
const VALORES_RAPIDOS = [50, 100, 200, 500];

/**
 * Valor da Contribuição (RF-041 e sua variante de campanha).
 *
 * Uma tela só para os dois contextos, como acontece no Pagamento via Pix:
 * com campanha, exibe o card navy de contexto e os valores sugeridos dela;
 * sem campanha, exibe o tipo escolhido e o toggle de recorrência (RF-046).
 *
 * Digitar o valor é a ação principal desta etapa — por isso ela ganhou tela
 * própria, em vez de dividir espaço (e exigir scroll) com a escolha do tipo.
 */
export default function ValorContribuicaoScreen({
  navigation,
}: DizimosScreenProps<'ValorContribuicao'>) {
  const { tipo, campanha, valor, recorrente, setValor, setRecorrente } = useContribuicao();

  // Tipo campanha sem campanha escolhida: só acontece via deep link ou
  // restauração de estado, mas deixaria a tela sem contexto nenhum.
  if (tipo === 'campanha' && !campanha) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <Text style={styles.aviso}>Nenhuma campanha selecionada.</Text>
        <Button
          label="Escolher campanha"
          variant="secondary"
          onPress={() => navigation.replace('SelecionarCampanha')}
        />
      </SafeAreaView>
    );
  }

  const valoresSugeridos = campanha?.valoresSugeridos ?? VALORES_RAPIDOS;
  const progresso = campanha ? campanha.valorArrecadado / campanha.valorMeta : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <BrandBadge />
          <View style={styles.tituloRow}>
            <BackButton onPress={() => navigation.goBack()} />
            <Text style={styles.pageTitle}>
              {campanha ? 'Sua Doação' : 'Valor da Contribuição'}
            </Text>
          </View>

          {campanha ? (
            <CardNavy style={styles.contextoCard}>
              <ImagemComFallback
                uri={campanha.imagemUrl}
                style={styles.contextoImagem}
                iconSize={26}
              />
              <View style={styles.contextoTexts}>
                <Text style={styles.contextoLabel}>VOCÊ ESTÁ APOIANDO</Text>
                <Text style={styles.contextoNome} numberOfLines={2}>
                  {campanha.nome}
                </Text>
                <View style={styles.contextoProgresso}>
                  <ProgressBar progresso={progresso} variant="sobreNavy" style={styles.barra} />
                  <Text style={styles.contextoPercentual}>{Math.round(progresso * 100)}%</Text>
                </View>
              </View>
            </CardNavy>
          ) : (
            <View style={styles.tipoBadge}>
              <View style={styles.tipoIcone}>
                <Ionicons name={ICONES_TIPO[tipo]} size={20} color={colors.accentOlive} />
              </View>
              <Text style={styles.tipoLabel}>{ROTULOS_TIPO[tipo]}</Text>
            </View>
          )}

          <Text style={styles.pergunta}>Quanto você quer contribuir?</Text>

          <CampoValor valor={valor} onChange={setValor} />

          <View style={styles.chipsRow}>
            {valoresSugeridos.map((sugerido) => (
              <Chip
                key={sugerido}
                label={formatarMoeda(sugerido).replace(',00', '')}
                ativo={valor === sugerido}
                onPress={() => setValor(sugerido)}
              />
            ))}
          </View>

          {campanha ? (
            <View style={styles.motivacional}>
              <Text style={styles.motivacionalText}>{campanha.textoMotivacional}</Text>
              <Ionicons name="heart-outline" size={16} color={colors.accentOlive} />
            </View>
          ) : (
            /* Recorrência mensal (RF-046) — não se aplica a doação de campanha. */
            <View style={styles.recorrenteCard}>
              <Text style={styles.recorrenteLabel}>Contribuição recorrente mensal</Text>
              <Switch
                value={recorrente}
                onValueChange={setRecorrente}
                trackColor={{ false: colors.stepInactive, true: colors.accentOlive }}
                thumbColor={colors.white}
                ios_backgroundColor={colors.stepInactive}
                accessibilityLabel="Contribuição recorrente mensal"
              />
            </View>
          )}
        </ScrollView>

        {/* Rodapé fixo, dentro do KeyboardAvoidingView para subir com o teclado. */}
        <View style={styles.footer}>
          <Button
            label="Continuar"
            disabled={valor <= 0}
            onPress={() => navigation.navigate('PagamentoPix')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  flex: {
    flex: 1,
  },
  centro: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingHorizontal: spacing['2xl'],
  },
  aviso: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  pageTitle: {
    flex: 1,
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  contextoCard: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  contextoImagem: {
    width: 84,
    height: 84,
    borderRadius: radius.lg,
  },
  contextoTexts: {
    flex: 1,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  contextoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  contextoNome: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.white,
  },
  contextoProgresso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  barra: {
    flex: 1,
  },
  contextoPercentual: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.accentGold,
  },
  tipoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    paddingRight: spacing.xl,
    paddingLeft: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  tipoIcone: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipoLabel: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pergunta: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  motivacional: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  motivacionalText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  recorrenteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  recorrenteLabel: {
    flex: 1,
    fontSize: fontSize.md,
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
