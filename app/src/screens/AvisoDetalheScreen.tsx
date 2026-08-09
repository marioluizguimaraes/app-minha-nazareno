import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Linking,
  Share,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AvisoCategoriaBadge, Button, ImagemComFallback } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getAvisoPorId, type Aviso } from '@services/avisosService';
import { diaMesAnoPorExtenso, dataPorExtenso } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { InicioScreenProps } from '@navigation/types';

/** Detalhe do Aviso (RF-071). */
export default function AvisoDetalheScreen({
  navigation,
  route,
}: InicioScreenProps<'AvisoDetalhe'>) {
  const { avisoId } = route.params;
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    const encontrado = await getAvisoPorId(avisoId);
    setAviso(encontrado ?? null);
  }, [avisoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function compartilhar() {
    if (!aviso) return;
    await Share.share({ message: `${aviso.titulo}\n${aviso.resumo}` });
  }

  function ligar() {
    if (!aviso?.contato) return;
    Linking.openURL(`tel:${aviso.contato.telefone.replace(/\D/g, '')}`).catch(() =>
      Alert.alert('Não foi possível ligar', `Tente discar ${aviso.contato?.telefone} manualmente.`),
    );
  }

  function acionarCta() {
    // Sem fluxo de inscrição definido ainda (fora do escopo desta fase);
    // confirma a ação e orienta a pessoa a procurar a secretaria.
    Alert.alert(
      'Inscrição recebida',
      'Em breve a secretaria da igreja entrará em contato com você.',
    );
  }

  if (!aviso) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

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
        <ImagemComFallback uri={aviso.imagemUrl} style={styles.capa} iconSize={48}>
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
              <TouchableOpacity
                style={styles.capaBotao}
                onPress={compartilhar}
                accessibilityRole="button"
                accessibilityLabel="Compartilhar aviso"
              >
                <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {aviso.urgente && (
            <View style={styles.urgenteBadge}>
              <Text style={styles.urgenteLabel}>URGENTE</Text>
            </View>
          )}
        </ImagemComFallback>

        <View style={styles.conteudo}>
          <AvisoCategoriaBadge categoria={aviso.categoria} />
          <Text style={styles.titulo}>{aviso.titulo}</Text>

          {aviso.prazoLimite && (
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.meta}>
                Inscrições até {diaMesAnoPorExtenso(aviso.prazoLimite)}
              </Text>
            </View>
          )}

          <View style={styles.divisoria} />

          {aviso.conteudo.split('\n\n').map((paragrafo, index) => (
            <Text key={index} style={styles.paragrafo}>
              {paragrafo}
            </Text>
          ))}

          {aviso.contato && (
            <View style={styles.contatoCard}>
              <View style={styles.contatoIcone}>
                <Ionicons name="call-outline" size={22} color={colors.accentOlive} />
              </View>
              <View style={styles.contatoTexts}>
                <Text style={styles.contatoLabel}>{aviso.contato.label}</Text>
                <Text style={styles.contatoMeta}>
                  {aviso.contato.telefone} • {aviso.contato.horarioAtendimento}
                </Text>
              </View>
              <TouchableOpacity style={styles.ligarBotao} onPress={ligar}>
                <Text style={styles.ligarLabel}>Ligar</Text>
              </TouchableOpacity>
            </View>
          )}

          {(aviso.localEvento || aviso.dataHoraEvento) && (
            <>
              <Text style={styles.secaoTitulo}>Local e horário</Text>
              <View style={styles.listaCard}>
                {aviso.localEvento && (
                  <View
                    style={[styles.infoRow, aviso.dataHoraEvento && styles.infoRowComDivisoria]}
                  >
                    <View style={styles.infoIcone}>
                      <Ionicons name="location-outline" size={18} color={colors.accentOlive} />
                    </View>
                    <Text style={styles.infoTexto}>{aviso.localEvento}</Text>
                  </View>
                )}
                {aviso.dataHoraEvento && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoIcone}>
                      <Ionicons name="time-outline" size={18} color={colors.accentOlive} />
                    </View>
                    <Text style={styles.infoTexto}>{dataPorExtenso(aviso.dataHoraEvento)}</Text>
                  </View>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {aviso.cta && (
        <SafeAreaView style={styles.footerSafe}>
          <View style={styles.footer}>
            <Button label={aviso.cta.label} onPress={acionarCta} />
          </View>
        </SafeAreaView>
      )}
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
    height: 280,
    justifyContent: 'space-between',
  },
  capaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  capaBotao: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgenteBadge: {
    alignSelf: 'flex-start',
    margin: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.accentNotification,
  },
  urgenteLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.white,
  },
  conteudo: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  titulo: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  divisoria: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  paragrafo: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 26,
  },
  contatoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.iconBg,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  contatoIcone: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contatoTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  contatoLabel: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  contatoMeta: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  ligarBotao: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
  },
  ligarLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.white,
  },
  secaoTitulo: {
    marginTop: spacing.md,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  listaCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  infoRowComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  infoIcone: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTexto: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  footerSafe: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.bgPrimary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
});
