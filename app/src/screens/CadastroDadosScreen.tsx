import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthBackground, BackButton, Button, Card, Input, StepIndicator } from '@components/index';
import { colors, spacing, fontSize, radius, PASSOS_CADASTRO } from '@constants/index';
import { criarUsuario } from '@services/usuarioService';
import type { CadastroScreenProps } from '@navigation/types';

/**
 * Cadastro — Etapa 1 "Dados" (RF-010).
 * Acesso: link "Cadastre-se" no Login · Navega para: Verificação de Telefone.
 */
export default function CadastroDadosScreen({ navigation }: CadastroScreenProps<'CadastroDados'>) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [aceiteTermos, setAceiteTermos] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function formatarTelefone(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  const podeAvancar = aceiteTermos && Boolean(nome && email && telefone && senha);

  async function handleCriarConta() {
    setEnviando(true);
    try {
      const usuario = await criarUsuario({ nome, email, telefone, senha });
      navigation.navigate('VerificacaoTelefone', { telefone: usuario.telefone });
    } catch (error) {
      Alert.alert('Não foi possível criar sua conta', (error as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton onPress={() => navigation.goBack()} />

          <Text style={styles.title}>Criar sua conta</Text>
          <Text style={styles.subtitle}>Faça parte da nossa comunidade</Text>

          <View style={styles.steps}>
            <StepIndicator steps={PASSOS_CADASTRO} currentStep={0} />
          </View>

          <Card>
            <Input
              label="Nome completo"
              icon="person-outline"
              placeholder="Digite seu nome"
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
            />
            <Input
              label="E-mail"
              icon="mail-outline"
              placeholder="seu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <Input
              label="Telefone / WhatsApp"
              icon="call-outline"
              placeholder="(84) 99999-9999"
              value={telefone}
              onChangeText={(t) => setTelefone(formatarTelefone(t))}
              keyboardType="phone-pad"
            />
            <Input
              label="Senha"
              icon="lock-closed-outline"
              placeholder="••••••••••"
              value={senha}
              onChangeText={setSenha}
              secure
            />
          </Card>

          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => setAceiteTermos((v) => !v)}
            activeOpacity={0.7}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: aceiteTermos }}
          >
            <View style={[styles.checkbox, aceiteTermos && styles.checkboxChecked]}>
              {aceiteTermos && <Ionicons name="checkmark" size={14} color={colors.textOnDark} />}
            </View>
            <Text style={styles.termsText}>
              Li e aceito os <Text style={styles.termsLink}>Termos de Uso</Text> e a{' '}
              <Text style={styles.termsLink}>Política de Privacidade</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.action}>
            <Button
              label="Criar Conta"
              icon="arrow-forward"
              disabled={!podeAvancar}
              loading={enviando}
              onPress={handleCriarConta}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Entrar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  title: {
    marginTop: spacing.xl,
    fontSize: fontSize['2xl'] + 2,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  steps: {
    marginTop: spacing.xl,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accentOlive,
    borderColor: colors.accentOlive,
  },
  termsText: {
    flex: 1,
    fontSize: fontSize.xs + 1,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  termsLink: {
    color: colors.accentOlive,
    fontWeight: '700',
  },
  action: {
    marginTop: spacing.xl,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  footerLink: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
