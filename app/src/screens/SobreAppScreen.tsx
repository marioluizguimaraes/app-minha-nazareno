import { View, Text, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackButton, BrandBadge } from '@components/index';
import { colors, spacing, fontSize, radius, SOBRE_APP } from '@constants/index';
import type { InicioScreenProps } from '@navigation/types';

/** Sobre o App (RF-093) — conteúdo institucional estático. */
export default function SobreAppScreen({ navigation }: InicioScreenProps<'SobreApp'>) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Sobre o App</Text>
        </View>

        <View style={styles.marca}>
          <BrandBadge size={72} variant="logo" />
          <Text style={styles.nomeApp}>Minha Nazareno</Text>
          <Text style={styles.versao}>{SOBRE_APP.versao}</Text>
        </View>

        <Text style={styles.descricao}>{SOBRE_APP.descricao}</Text>

        <Text style={styles.secaoTitulo}>O que você encontra aqui</Text>
        <View style={styles.destaquesCard}>
          {SOBRE_APP.destaques.map((destaque, index) => (
            <View
              key={destaque}
              style={[
                styles.destaqueItem,
                index < SOBRE_APP.destaques.length - 1 && styles.destaqueItemComDivisoria,
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color={colors.accentOlive} />
              <Text style={styles.destaqueTexto}>{destaque}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.rodape}>Feito com ♥ para a comunidade da igreja.</Text>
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
  marca: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing['2xl'],
    marginBottom: spacing.xl,
  },
  nomeApp: {
    marginTop: spacing.md,
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  versao: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  descricao: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  secaoTitulo: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  destaquesCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  destaqueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  destaqueItemComDivisoria: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  destaqueTexto: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  rodape: {
    marginTop: spacing['2xl'],
    textAlign: 'center',
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
