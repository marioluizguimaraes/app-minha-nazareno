import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import {
  BackButton,
  BrandBadge,
  Button,
  CardNavy,
  ImagemComFallback,
  ProgressBar,
} from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { useContribuicao } from '@contexts/ContribuicaoContext';
import { getUsuario } from '@services/usuarioService';
import {
  criarCobrancaPix,
  cancelarCobranca,
  type CobrancaPix,
} from '@services/contribuicoesService';
import { formatarMoeda } from '@utils/moeda';
import { contagemRegressiva } from '@utils/data';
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

const INSTRUCOES = [
  'Abra o app do seu banco',
  'Escolha pagar via Pix',
  'Escaneie o QR Code ou cole o código copiado',
];

/**
 * Pagamento via Pix (RF-042).
 * A mesma tela atende os dois contextos: Dízimo/Oferta genérico e Campanha —
 * só o card de resumo navy muda, conforme a origem do fluxo.
 */
export default function PagamentoPixScreen({ navigation }: DizimosScreenProps<'PagamentoPix'>) {
  const { tipo, campanha, valor, cobrancaId, setCobrancaId, limpar } = useContribuicao();
  const [cobranca, setCobranca] = useState<CobrancaPix | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [totalSegundos, setTotalSegundos] = useState(1);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function abrirCobranca() {
      try {
        const usuario = await getUsuario();
        const nova = await criarCobrancaPix({
          usuarioId: usuario.id,
          tipo,
          campanhaId: campanha?.id ?? null,
          valor,
        });
        if (!ativo) return;
        setCobranca(nova);
        setCobrancaId(nova.id);
        setSegundosRestantes(nova.expiraEmSegundos);
        setTotalSegundos(nova.expiraEmSegundos);
      } catch (error) {
        if (!ativo) return;
        Alert.alert('Não foi possível gerar o Pix', (error as Error).message);
        navigation.goBack();
      }
    }

    abrirCobranca();
    return () => {
      ativo = false;
    };
    // Roda uma vez: a cobrança é criada ao entrar na tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (segundosRestantes <= 0) return;
    const timer = setTimeout(() => setSegundosRestantes((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [segundosRestantes]);

  const expirado = Boolean(cobranca) && segundosRestantes <= 0;

  async function copiarCodigo() {
    if (!cobranca) return;
    await Clipboard.setStringAsync(cobranca.codigoPix);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  async function cancelar() {
    if (cobrancaId) await cancelarCobranca(cobrancaId);
    limpar();
    navigation.popToTop();
  }

  if (!cobranca) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
        <Text style={styles.carregandoText}>Gerando seu código Pix…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BrandBadge />
        <View style={styles.tituloRow}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Pagamento via Pix</Text>
        </View>

        {campanha ? (
          <CardNavy style={styles.resumoCampanha}>
            <View style={styles.resumoCampanhaTopo}>
              <ImagemComFallback
                uri={campanha.imagemUrl}
                style={styles.resumoImagem}
                iconSize={24}
              />
              <View style={styles.resumoCampanhaTexts}>
                <Text style={styles.resumoLabel}>DOAÇÃO PARA</Text>
                <Text style={styles.resumoCampanhaNome} numberOfLines={2}>
                  {campanha.nome}
                </Text>
              </View>
            </View>
            <View style={styles.resumoDivisoria} />
            <Text style={styles.resumoValor}>{formatarMoeda(valor)}</Text>
          </CardNavy>
        ) : (
          <CardNavy style={styles.resumoGenerico}>
            <Text style={styles.resumoLabel}>VOCÊ ESTÁ CONTRIBUINDO COM</Text>
            <Text style={styles.resumoValor}>{formatarMoeda(valor)}</Text>
            <View style={styles.resumoTipoRow}>
              <Ionicons name={ICONES_TIPO[tipo]} size={18} color={colors.accentGold} />
              <Text style={styles.resumoTipoText}>{ROTULOS_TIPO[tipo]}</Text>
            </View>
          </CardNavy>
        )}

        <View style={styles.expiracao}>
          <View style={styles.expiracaoLabelRow}>
            <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.expiracaoLabel}>
              {expirado ? 'Código expirado' : 'Este código expira em'}
            </Text>
          </View>
          <Text style={[styles.expiracaoTempo, expirado && styles.expiracaoTempoExpirado]}>
            {contagemRegressiva(Math.max(0, segundosRestantes))}
          </Text>
          <ProgressBar progresso={segundosRestantes / totalSegundos} altura={6} />
        </View>

        <View style={styles.qrCard}>
          {expirado ? (
            <View style={styles.qrExpirado}>
              <Ionicons name="refresh-outline" size={40} color={colors.textSecondary} />
              <Text style={styles.qrExpiradoText}>
                O código expirou. Volte e gere uma nova cobrança.
              </Text>
            </View>
          ) : (
            <QRCode
              value={cobranca.codigoPix}
              size={220}
              color={colors.textPrimary}
              backgroundColor={colors.surfaceCard}
            />
          )}
          <Text style={styles.qrLegenda}>Escaneie com o app do seu banco</Text>
        </View>

        <View style={styles.ouRow}>
          <View style={styles.ouLinha} />
          <Text style={styles.ouText}>ou</Text>
          <View style={styles.ouLinha} />
        </View>

        <View style={styles.copiaCola}>
          <Text style={styles.codigo} numberOfLines={1}>
            {cobranca.codigoPix}
          </Text>
          <TouchableOpacity
            style={styles.copiarBotao}
            onPress={copiarCodigo}
            disabled={expirado}
            accessibilityRole="button"
            accessibilityLabel="Copiar código Pix"
          >
            <Ionicons
              name={copiado ? 'checkmark' : 'copy-outline'}
              size={20}
              color={colors.accentOlive}
            />
            <Text style={styles.copiarLabel}>{copiado ? 'Copiado' : 'Copiar'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.instrucoes}>
          {INSTRUCOES.map((instrucao, index) => (
            <View key={instrucao} style={styles.instrucaoRow}>
              <View style={styles.instrucaoNumero}>
                <Text style={styles.instrucaoNumeroText}>{index + 1}</Text>
              </View>
              <Text style={styles.instrucaoText}>{instrucao}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/*
        Rodapé fixo, como no protótipo. Sem gateway não há webhook para avisar
        do pagamento, então "Já paguei" faz o papel dessa confirmação para o
        fluxo ficar navegável de ponta a ponta.
      */}
      <View style={styles.footer}>
        <Button
          label="Já paguei"
          disabled={expirado}
          onPress={() => navigation.navigate('ConfirmacaoPagamento')}
        />
        <Button label="Cancelar" variant="secondary" onPress={cancelar} />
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
    gap: spacing.lg,
  },
  carregandoText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  scroll: {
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
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  resumoGenerico: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  resumoCampanha: {
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  resumoCampanhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  resumoImagem: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
  },
  resumoCampanhaTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  resumoCampanhaNome: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.white,
  },
  resumoDivisoria: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  resumoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  resumoValor: {
    fontSize: fontSize['3xl'] + 4,
    fontWeight: '800',
    color: colors.white,
  },
  resumoTipoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  resumoTipoText: {
    fontSize: fontSize.md,
    color: colors.white,
  },
  expiracao: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing['2xl'],
  },
  expiracaoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  expiracaoLabel: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  expiracaoTempo: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.accentOlive,
  },
  expiracaoTempoExpirado: {
    color: colors.accentNotification,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  qrExpirado: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  qrExpiradoText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  qrLegenda: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  ouRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  ouLinha: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  ouText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  copiaCola: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  codigo: {
    flex: 1,
    fontSize: fontSize.sm,
    fontFamily: 'Courier',
    color: colors.textPrimary,
  },
  copiarBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  copiarLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  instrucoes: {
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  instrucaoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  instrucaoNumero: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instrucaoNumeroText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.white,
  },
  instrucaoText: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  footer: {
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.bgPrimary,
  },
});
