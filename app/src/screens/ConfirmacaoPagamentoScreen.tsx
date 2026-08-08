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
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { useContribuicao } from '@contexts/ContribuicaoContext';
import { confirmarPagamento, type Contribuicao } from '@services/contribuicoesService';
import { formatarMoeda } from '@utils/moeda';
import { dataHoraCompleta } from '@utils/data';
import type { DizimosScreenProps } from '@navigation/types';

const ROTULOS_TIPO = {
  dizimo: 'Dízimo',
  oferta: 'Oferta',
  campanha: 'Campanha',
  missoes: 'Missões',
};

const ROTULOS_METODO = {
  pix: 'Pix',
  cartao: 'Cartão',
};

/** Confirmação de Pagamento + Comprovante (RF-043, RF-044). */
export default function ConfirmacaoPagamentoScreen({
  navigation,
}: DizimosScreenProps<'ConfirmacaoPagamento'>) {
  const { cobrancaId, limpar } = useContribuicao();
  const [contribuicao, setContribuicao] = useState<Contribuicao | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function confirmar() {
      if (!cobrancaId) {
        if (ativo) setErro('Nenhuma cobrança em andamento.');
        return;
      }
      try {
        const registrada = await confirmarPagamento(cobrancaId);
        if (ativo) setContribuicao(registrada);
      } catch (error) {
        if (ativo) setErro((error as Error).message);
      }
    }

    confirmar();
    return () => {
      ativo = false;
    };
  }, [cobrancaId]);

  /** Encerra o fluxo limpando o estado, para a próxima contribuição começar do zero. */
  function encerrar(destino: 'inicio' | 'historico') {
    limpar();
    if (destino === 'historico') {
      navigation.replace('Historico');
      return;
    }
    navigation.popToTop();
    navigation.getParent()?.navigate('Inicio');
  }

  async function compartilhar() {
    if (!contribuicao) return;
    const titulo = contribuicao.campanha?.nome ?? ROTULOS_TIPO[contribuicao.tipo];
    await Share.share({
      message:
        `Comprovante Nazasul\n${titulo}\n${formatarMoeda(contribuicao.valor)}\n` +
        `${dataHoraCompleta(contribuicao.dataHora)}\nCódigo: ${contribuicao.codigoTransacao}`,
    });
  }

  if (erro) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <Text style={styles.erroText}>{erro}</Text>
        <Button label="Voltar" variant="secondary" onPress={() => navigation.popToTop()} />
      </SafeAreaView>
    );
  }

  if (!contribuicao) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
        <Text style={styles.carregandoText}>Confirmando seu pagamento…</Text>
      </SafeAreaView>
    );
  }

  const tipoExibido = contribuicao.campanha?.nome ?? ROTULOS_TIPO[contribuicao.tipo];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={72} color={colors.white} />
        </View>

        <Text style={styles.titulo}>Contribuição Confirmada!</Text>
        <Text style={styles.subtitulo}>
          Obrigado por sua generosidade{'\n'}e por semear nesta obra
        </Text>

        <View style={styles.comprovante}>
          <Linha rotulo="Tipo de contribuição" valor={tipoExibido} />
          <Linha rotulo="Valor" valor={formatarMoeda(contribuicao.valor)} />
          <Linha rotulo="Data" valor={dataHoraCompleta(contribuicao.dataHora)} />
          <Linha rotulo="Método" valor={ROTULOS_METODO[contribuicao.metodo]} />
          <Linha rotulo="Código da transação" valor={contribuicao.codigoTransacao} ultimo />

          {/* Recorte serrilhado, como num comprovante destacável */}
          <View style={styles.serrilha}>
            {Array.from({ length: 28 }).map((_, index) => (
              <View key={index} style={styles.serrilhaPonto} />
            ))}
          </View>

          <View style={styles.selo}>
            <View style={styles.seloIcone}>
              <Ionicons name="business-outline" size={20} color={colors.accentGold} />
            </View>
            <Text style={styles.seloTexto}>
              <Text style={styles.seloMarca}>Nazasul</Text> • Comprovante Oficial
            </Text>
          </View>
        </View>

        <View style={styles.acoesSecundarias}>
          <TouchableOpacity style={styles.acaoSecundaria} onPress={compartilhar}>
            <Ionicons name="share-outline" size={20} color={colors.accentOlive} />
            <Text style={styles.acaoSecundariaLabel}>Compartilhar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.acaoSecundaria}
            onPress={() =>
              Alert.alert('Baixar PDF', 'A geração do PDF depende da definição do gateway.')
            }
          >
            <Ionicons name="download-outline" size={20} color={colors.accentOlive} />
            <Text style={styles.acaoSecundariaLabel}>Baixar PDF</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.acaoPrincipal}>
          <Button label="Voltar para o Início" onPress={() => encerrar('inicio')} />
          <TouchableOpacity style={styles.link} onPress={() => encerrar('historico')}>
            <Text style={styles.linkText}>Ver histórico de contribuições</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Linha({
  rotulo,
  valor,
  ultimo = false,
}: {
  rotulo: string;
  valor: string;
  ultimo?: boolean;
}) {
  return (
    <View style={[styles.linha, !ultimo && styles.linhaComDivisoria]}>
      <Text style={styles.linhaRotulo}>{rotulo}</Text>
      <Text style={styles.linhaValor} numberOfLines={1}>
        {valor}
      </Text>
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
    gap: spacing.lg,
    paddingHorizontal: spacing['2xl'],
  },
  carregandoText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  erroText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scroll: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing['2xl'],
  },
  checkCircle: {
    width: 140,
    height: 140,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    marginTop: spacing.xl,
    fontSize: fontSize['2xl'] + 4,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitulo: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  comprovante: {
    alignSelf: 'stretch',
    marginTop: spacing['2xl'],
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  linhaComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  linhaRotulo: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  linhaValor: {
    flexShrink: 1,
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  serrilha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  serrilhaPonto: {
    width: 5,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.divider,
  },
  selo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  seloIcone: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seloTexto: {
    fontSize: fontSize.md,
    color: colors.accentGold,
  },
  seloMarca: {
    fontWeight: '800',
  },
  acoesSecundarias: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  acaoSecundaria: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.accentOlive,
  },
  acaoSecundariaLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accentOlive,
  },
  acaoPrincipal: {
    alignSelf: 'stretch',
    marginTop: spacing['2xl'],
    gap: spacing.lg,
  },
  link: {
    alignSelf: 'center',
  },
  linkText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    textDecorationLine: 'underline',
  },
});
