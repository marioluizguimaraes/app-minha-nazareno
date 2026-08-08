import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface EmBreveScreenProps {
  titulo: string;
  fase: string;
}

/**
 * Placeholder das abas ainda não construídas.
 *
 * O plano manda plugar a Bottom Tab Bar já na Fase 2, mesmo com as outras
 * abas vazias — esta tela deixa explícito em qual fase cada uma entra,
 * em vez de abrir um branco sem explicação.
 */
export function EmBreveScreen({ titulo, fase }: EmBreveScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Ionicons name="construct-outline" size={32} color={colors.accentOlive} />
        </View>
        <Text style={styles.title}>{titulo}</Text>
        <Text style={styles.subtitle}>Esta tela será construída na {fase}.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing['2xl'],
  },
  icon: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
