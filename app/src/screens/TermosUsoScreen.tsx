import { View, Text, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { BackButton, BrandBadge } from '@components/index';
import { colors, spacing, fontSize, TERMOS_DE_USO } from '@constants/index';
import type { InicioScreenProps } from '@navigation/types';

/** Termos de Uso (RF-093) — conteúdo institucional estático. */
export default function TermosUsoScreen({ navigation }: InicioScreenProps<'TermosUso'>) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BrandBadge />

        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Termos de Uso</Text>
        </View>

        <Text style={styles.atualizadoEm}>Atualizado em {TERMOS_DE_USO.atualizadoEm}</Text>

        {TERMOS_DE_USO.secoes.map((secao) => (
          <View key={secao.titulo} style={styles.secao}>
            <Text style={styles.secaoTitulo}>{secao.titulo}</Text>
            <Text style={styles.secaoTexto}>{secao.texto}</Text>
          </View>
        ))}
      </ScrollView>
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
    paddingBottom: spacing['2xl'],
  },
  header: {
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
  atualizadoEm: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  secao: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  secaoTitulo: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  secaoTexto: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
});
