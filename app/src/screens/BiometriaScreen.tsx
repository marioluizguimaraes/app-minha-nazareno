import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthBackground, BackButton, Button, Card, StepIndicator } from '@components/index';
import { colors, spacing, fontSize, radius, PASSOS_CADASTRO } from '@constants/index';
import { salvarPreferenciaBiometria } from '@services/usuarioService';
import type { CadastroScreenProps } from '@navigation/types';

/**
 * Ativação de Biometria — Etapa 3 "Segurança" (RF-013b).
 * Acesso: após verificar telefone · Navega para: Boas-vindas pós-cadastro.
 *
 * Conforme o plano de desenvolvimento, o registro real da biometria
 * (expo-local-authentication) fica para quando houver backend de autenticação —
 * aqui a preferência é apenas coletada.
 */
export default function BiometriaScreen({ navigation }: CadastroScreenProps<'Biometria'>) {
  const [biometriaAtiva, setBiometriaAtiva] = useState(true);
  const [salvando, setSalvando] = useState(false);

  /** "Pular por agora" também grava a preferência — só que como `false`. */
  async function concluir(ativa: boolean) {
    setSalvando(true);
    try {
      await salvarPreferenciaBiometria(ativa);
      navigation.navigate('BoasVindas');
    } catch (error) {
      Alert.alert('Não foi possível salvar a preferência', (error as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <AuthBackground>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BackButton onPress={() => navigation.goBack()} />

        <Text style={styles.title}>Proteja sua conta</Text>
        <Text style={styles.subtitle}>Ative o acesso rápido e seguro</Text>

        <View style={styles.steps}>
          <StepIndicator steps={PASSOS_CADASTRO} currentStep={2} />
        </View>

        <Card style={styles.card}>
          <View style={styles.iconBadge}>
            <Ionicons name="finger-print" size={44} color={colors.accentOlive} />
          </View>

          <Text style={styles.cardTitle}>Face ID / Touch ID</Text>
          <Text style={styles.cardDescription}>
            Entre no app de forma rápida e segura, sem precisar digitar sua senha a cada acesso
          </Text>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Ativar biometria</Text>
            <Switch
              value={biometriaAtiva}
              onValueChange={setBiometriaAtiva}
              trackColor={{ false: colors.stepInactive, true: colors.accentOlive }}
              thumbColor={colors.white}
              ios_backgroundColor={colors.stepInactive}
              accessibilityLabel="Ativar biometria"
            />
          </View>
        </Card>

        <View style={styles.noteRow}>
          <View style={styles.noteIcon}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.accentOlive} />
          </View>
          <Text style={styles.noteText}>
            Você pode alterar essa preferência depois em Configurações
          </Text>
        </View>

        <View style={styles.action}>
          <Button
            label="Concluir Cadastro"
            icon="arrow-forward"
            loading={salvando}
            onPress={() => concluir(biometriaAtiva)}
          />
          <TouchableOpacity style={styles.skip} disabled={salvando} onPress={() => concluir(false)}>
            <Text style={styles.skipText}>Pular por agora</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  title: {
    marginTop: spacing['2xl'],
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  steps: {
    marginTop: spacing.xl,
  },
  card: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  iconBadge: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  toggleLabel: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  noteIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  action: {
    marginTop: 'auto',
    paddingTop: spacing['2xl'],
    gap: spacing.lg,
  },
  skip: {
    alignSelf: 'center',
  },
  skipText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
