import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AuthBackground,
  BackButton,
  Button,
  Card,
  OtpInput,
  StepIndicator,
} from '@components/index';
import { colors, spacing, fontSize, radius, PASSOS_CADASTRO } from '@constants/index';
import { enviarCodigoVerificacao, verificarCodigo } from '@services/usuarioService';
import type { CadastroScreenProps } from '@navigation/types';

const TAMANHO_CODIGO = 6;

function formatarContagem(segundos: number) {
  const min = String(Math.floor(segundos / 60)).padStart(2, '0');
  const seg = String(segundos % 60).padStart(2, '0');
  return `${min}:${seg}`;
}

/**
 * Verificação de Telefone — Etapa 2 "Contato" (RF-013a).
 * Acesso: após submeter Cadastro · Navega para: Ativação de Biometria.
 */
export default function VerificacaoTelefoneScreen({
  navigation,
  route,
}: CadastroScreenProps<'VerificacaoTelefone'>) {
  const { telefone } = route.params;
  const [codigo, setCodigo] = useState('');
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [verificando, setVerificando] = useState(false);

  // Dispara o primeiro envio do código ao abrir a tela.
  useEffect(() => {
    let ativo = true;
    enviarCodigoVerificacao(telefone)
      .then(({ expiraEmSegundos }) => {
        if (ativo) setSegundosRestantes(expiraEmSegundos);
      })
      .catch(() => {
        if (ativo) Alert.alert('Não foi possível enviar o código', 'Tente reenviar.');
      });
    return () => {
      ativo = false;
    };
  }, [telefone]);

  useEffect(() => {
    if (segundosRestantes === 0) return;
    const timer = setTimeout(() => setSegundosRestantes((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [segundosRestantes]);

  const podeReenviar = segundosRestantes === 0;
  const codigoCompleto = codigo.replace(/\D/g, '').length === TAMANHO_CODIGO;

  async function handleReenviar() {
    try {
      const { expiraEmSegundos } = await enviarCodigoVerificacao(telefone);
      setSegundosRestantes(expiraEmSegundos);
    } catch (error) {
      Alert.alert('Não foi possível reenviar', (error as Error).message);
    }
  }

  async function handleVerificar() {
    setVerificando(true);
    try {
      await verificarCodigo(telefone, codigo);
      navigation.navigate('Biometria');
    } catch (error) {
      Alert.alert('Código não confere', (error as Error).message);
    } finally {
      setVerificando(false);
    }
  }

  return (
    <AuthBackground>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <BackButton onPress={() => navigation.goBack()} />

        <Text style={styles.title}>Verifique seu número</Text>
        <Text style={styles.subtitle}>
          Enviamos um código de {TAMANHO_CODIGO} dígitos para{'\n'}
          {telefone}
        </Text>

        <View style={styles.steps}>
          <StepIndicator steps={PASSOS_CADASTRO} currentStep={1} />
        </View>

        <Card style={styles.card}>
          <View style={styles.iconBadge}>
            <Ionicons name="chatbox-ellipses" size={30} color={colors.accentOlive} />
          </View>

          <OtpInput length={TAMANHO_CODIGO} value={codigo} onChangeText={setCodigo} />

          {podeReenviar ? (
            <TouchableOpacity onPress={handleReenviar}>
              <Text style={styles.resendLink}>Reenviar código</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.resendText}>
              Reenviar código em{' '}
              <Text style={styles.resendTimer}>{formatarContagem(segundosRestantes)}</Text>
            </Text>
          )}
        </Card>

        <View style={styles.changeNumberRow}>
          <Text style={styles.changeNumberText}>Número errado? </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.changeNumberLink}>Alterar número</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.action}>
          <Button
            label="Verificar"
            icon="arrow-forward"
            disabled={!codigoCompleto}
            loading={verificando}
            onPress={handleVerificar}
          />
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
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  steps: {
    marginTop: spacing.xl,
  },
  card: {
    marginTop: spacing.xl,
    alignItems: 'center',
    gap: spacing.xl,
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  resendTimer: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  resendLink: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.accentOlive,
  },
  changeNumberRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  changeNumberText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  changeNumberLink: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.accentOlive,
  },
  action: {
    marginTop: 'auto',
    paddingTop: spacing['2xl'],
  },
});
