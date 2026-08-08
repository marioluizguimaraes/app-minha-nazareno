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
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandBadge, Button, Input } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  autenticar,
  autenticarComProvedor,
  solicitarRecuperacaoSenha,
} from '@services/usuarioService';
import type { AuthScreenProps } from '@navigation/types';

/**
 * Login (RF-011, RF-012).
 * Ponto de entrada do app (usuário deslogado) · Navega para: Cadastro, Home.
 */
export default function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [entrando, setEntrando] = useState(false);

  const podeEntrar = Boolean(email && senha);

  async function handleEntrar() {
    setEntrando(true);
    try {
      await autenticar(email, senha);
      navigation.replace('App');
    } catch (error) {
      Alert.alert('Não foi possível entrar', (error as Error).message);
    } finally {
      setEntrando(false);
    }
  }

  async function handleProvedor(provedor: 'google' | 'apple') {
    setEntrando(true);
    try {
      await autenticarComProvedor(provedor);
      navigation.replace('App');
    } catch (error) {
      Alert.alert('Não foi possível entrar', (error as Error).message);
    } finally {
      setEntrando(false);
    }
  }

  async function handleEsqueciSenha() {
    try {
      await solicitarRecuperacaoSenha(email);
      Alert.alert('Verifique seu e-mail', 'Enviamos um link para você redefinir sua senha.');
    } catch (error) {
      Alert.alert('Recuperação de senha', (error as Error).message);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brand}>
            <BrandBadge size={110} variant="logo" />
            <Text style={styles.wordmark}>IGREJA NAZASUL</Text>
          </View>

          <Text style={styles.title}>Bem-vindo de volta!</Text>
          <Text style={styles.subtitle}>Entre para continuar sua jornada com a Nazasul</Text>

          <View style={styles.form}>
            <Input
              label="E-mail"
              icon="mail-outline"
              placeholder="seu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              variant="contornado"
            />
            <Input
              label="Senha"
              icon="lock-closed-outline"
              placeholder="••••••••"
              value={senha}
              onChangeText={setSenha}
              secure
              variant="contornado"
            />
          </View>

          <TouchableOpacity style={styles.forgot} onPress={handleEsqueciSenha}>
            <Text style={styles.forgotText}>Esqueci minha senha</Text>
          </TouchableOpacity>

          <View style={styles.action}>
            <Button
              label="Entrar"
              disabled={!podeEntrar}
              loading={entrando}
              onPress={handleEntrar}
            />
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>ou continue com</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialRow}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleProvedor('google')}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-google" size={22} color={colors.textPrimary} />
              <Text style={styles.socialLabel}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleProvedor('apple')}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-apple" size={22} color={colors.textPrimary} />
              <Text style={styles.socialLabel}>Apple</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Não tem uma conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('CadastroDados')}>
              <Text style={styles.footerLink}>Cadastre-se</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  brand: {
    alignItems: 'center',
    marginTop: spacing['3xl'],
    gap: spacing.lg,
  },
  wordmark: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    letterSpacing: 4,
    color: colors.textPrimary,
  },
  title: {
    marginTop: spacing['2xl'],
    fontSize: fontSize['2xl'] + 4,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    marginTop: spacing['2xl'],
    gap: spacing.xl,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: spacing.lg,
  },
  forgotText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accentOlive,
    textDecorationLine: 'underline',
  },
  action: {
    marginTop: spacing.xl,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  socialRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceCard,
  },
  socialLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: spacing['2xl'],
  },
  footerText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  footerLink: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.accentOlive,
  },
});
