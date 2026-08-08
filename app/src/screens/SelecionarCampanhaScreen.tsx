import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { BackButton, BrandBadge, CampanhaCard } from '@components/index';
import { colors, spacing, fontSize } from '@constants/index';
import { useContribuicao } from '@contexts/ContribuicaoContext';
import { getCampanhasAtivas, type Campanha } from '@services/campanhasService';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import type { DizimosScreenProps } from '@navigation/types';

/** Selecionar Campanha (RF-040a). */
export default function SelecionarCampanhaScreen({
  navigation,
}: DizimosScreenProps<'SelecionarCampanha'>) {
  const { setCampanha } = useContribuicao();
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [carregando, setCarregando] = useState(true);
  // Fixa o "agora" no carregamento para os prazos não oscilarem entre renders.
  const [agora] = useState(() => new Date());

  const carregar = useCallback(async () => {
    const lista = await getCampanhasAtivas();
    setCampanhas(lista);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const { refreshing, onRefresh } = usePullToRefresh(carregar);

  function escolher(campanha: Campanha) {
    setCampanha(campanha);
    navigation.navigate('ValorContribuicao');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <BrandBadge />
        <View style={styles.tituloRow}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.tituloTexts}>
            <Text style={styles.pageTitle}>Selecionar Campanha</Text>
            <Text style={styles.pageSubtitle}>Escolha qual campanha você quer apoiar</Text>
          </View>
        </View>
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator color={colors.accentOlive} />
        </View>
      ) : (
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
          {campanhas.map((campanha) => (
            <CampanhaCard
              key={campanha.id}
              campanha={campanha}
              agora={agora}
              onPress={() => escolher(campanha)}
            />
          ))}
          <Text style={styles.rodape}>Toque em uma campanha para continuar</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  tituloTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  pageTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pageSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  rodape: {
    textAlign: 'center',
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    paddingVertical: spacing.lg,
  },
});
