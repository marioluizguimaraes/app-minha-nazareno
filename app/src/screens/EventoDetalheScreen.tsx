import { useCallback, useEffect, useState } from 'react';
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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, CategoriaBadge, ImagemComFallback } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getEventoPorId,
  confirmarPresenca,
  cancelarPresenca,
  type EventoComPresenca,
} from '@services/eventosService';
import { dataPorExtenso, faixaDeHorario, diaDoMes, mesAbreviado } from '@utils/data';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { AgendaScreenProps } from '@navigation/types';

/** Detalhe do Evento (RF-021, RF-022). */
export default function EventoDetalheScreen({
  navigation,
  route,
}: AgendaScreenProps<'EventoDetalhe'>) {
  const { eventoId } = route.params;
  const [evento, setEvento] = useState<EventoComPresenca | null>(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const encontrado = await getEventoPorId(eventoId);
    setEvento(encontrado ?? null);
  }, [eventoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  async function alternarPresenca() {
    if (!evento) return;
    setSalvando(true);
    try {
      const atualizado = evento.confirmado
        ? await cancelarPresenca(evento.id)
        : await confirmarPresenca(evento.id);
      setEvento(atualizado);
    } catch (error) {
      Alert.alert('Não foi possível atualizar sua presença', (error as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  async function compartilhar() {
    if (!evento) return;
    await Share.share({
      message: `${evento.titulo}\n${dataPorExtenso(evento.dataHora)}\n${evento.local}`,
    });
  }

  if (!evento) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  const vagasEsgotadas = evento.vagasLimite !== null && evento.confirmados >= evento.vagasLimite;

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
        {/* Capa com header transparente sobre a imagem (seção 3.4) */}
        <ImagemComFallback uri={evento.imagemUrl} style={styles.capa} iconSize={48}>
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
                accessibilityLabel="Compartilhar evento"
              >
                <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <View style={styles.dataBadge}>
            <Text style={styles.dataDia}>{diaDoMes(evento.dataHora)}</Text>
            <Text style={styles.dataMes}>{mesAbreviado(evento.dataHora)}</Text>
          </View>
        </ImagemComFallback>

        <View style={styles.conteudo}>
          <CategoriaBadge categoria={evento.categoria} />
          <Text style={styles.titulo}>{evento.titulo}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>
              {dataPorExtenso(evento.dataHora).replace(
                / • .*/,
                ` • ${faixaDeHorario(evento.dataHora, evento.dataHoraFim)}`,
              )}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>{evento.local}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.infoText}>
              {evento.confirmados} pessoas confirmadas
              {evento.vagasLimite !== null && ` de ${evento.vagasLimite} vagas`}
            </Text>
          </View>

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Sobre o evento</Text>
          <Text style={styles.descricao}>{evento.descricao}</Text>

          <View style={styles.divisoria} />

          <Text style={styles.sectionTitle}>Localização</Text>
          {/* Mini-mapa: sem lib de mapas, o dado traz uma imagem estática. */}
          <ImagemComFallback uri={evento.mapaUrl} style={styles.mapa} iconSize={32}>
            <View style={styles.mapaPin}>
              <Ionicons name="location" size={28} color={colors.accentOlive} />
            </View>
          </ImagemComFallback>
          <Text style={styles.endereco}>{evento.endereco}</Text>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.footerSafe}>
        <View style={styles.footer}>
          {vagasEsgotadas && !evento.confirmado ? (
            <Button label="Vagas esgotadas" disabled />
          ) : (
            <Button
              label={evento.confirmado ? 'Cancelar Presença' : 'Confirmar Presença'}
              variant={evento.confirmado ? 'destrutivo' : 'primary'}
              icon={evento.confirmado ? 'close' : undefined}
              iconPosition="esquerda"
              loading={salvando}
              onPress={alternarPresenca}
            />
          )}
        </View>
      </SafeAreaView>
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
    height: 320,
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
  dataBadge: {
    alignSelf: 'flex-start',
    width: 74,
    marginLeft: spacing.xl,
    marginBottom: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
  },
  dataDia: {
    fontSize: fontSize['2xl'] + 4,
    fontWeight: '800',
    color: colors.white,
  },
  dataMes: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.white,
  },
  conteudo: {
    marginTop: -spacing['2xl'],
    backgroundColor: colors.bgPrimary,
    borderTopLeftRadius: radius.xl + spacing.sm,
    borderTopRightRadius: radius.xl + spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  titulo: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  divisoria: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  descricao: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  mapa: {
    height: 180,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapaPin: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endereco: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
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
