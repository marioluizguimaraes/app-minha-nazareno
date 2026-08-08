import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  background: '#F5EFE6',
  card: '#FFFFFF',
  inputBg: '#F0EBE1',
  iconBg: '#EBE0CE',
  primary: '#4A5C1A',
  text: '#1A1A0F',
  textSecondary: '#8A8580',
  stepInactive: '#D8D2C8',
  border: '#E0D8CC',
  white: '#FFFFFF',
};

const STEPS = ['Dados', 'Contato', 'Segurança'];

interface InputFieldProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  onToggleSecure?: () => void;
  showSecure?: boolean;
}

function InputField({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
  onToggleSecure,
  showSecure,
}: InputFieldProps) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={20} color={COLORS.text} />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showSecure}
          keyboardType={keyboardType}
          autoCapitalize="none"
        />
        {onToggleSecure && (
          <TouchableOpacity onPress={onToggleSecure} style={styles.eyeButton}>
            <Ionicons
              name={showSecure ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function CadastroDadosScreen({ navigation }: any) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aceiteTermos, setAceiteTermos] = useState(false);

  function formatarTelefone(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  return (
    <ImageBackground
      source={require('../../assets/images/bg/bg-cadastro.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Botão voltar */}
            <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack()}>
              <Ionicons name="arrow-back" size={20} color={COLORS.text} />
            </TouchableOpacity>

            {/* Cabeçalho */}
            <Text style={styles.title}>Criar sua conta</Text>
            <Text style={styles.subtitle}>Faça parte da nossa comunidade</Text>

            {/* Indicador de etapas */}
            <View style={styles.stepsContainer}>
              {STEPS.map((step, index) => (
                <View key={step} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepBar,
                      index === 0 ? styles.stepBarActive : styles.stepBarInactive,
                    ]}
                  />
                  <Text
                    style={[
                      styles.stepLabel,
                      index === 0 ? styles.stepLabelActive : styles.stepLabelInactive,
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              ))}
            </View>

            {/* Card do formulário */}
            <View style={styles.card}>
              <InputField
                label="Nome completo"
                icon="person-outline"
                placeholder="Digite seu nome"
                value={nome}
                onChangeText={setNome}
              />
              <InputField
                label="E-mail"
                icon="mail-outline"
                placeholder="seu@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
              <InputField
                label="Telefone / WhatsApp"
                icon="call-outline"
                placeholder="(84) 99999-9999"
                value={telefone}
                onChangeText={(t) => setTelefone(formatarTelefone(t))}
                keyboardType="phone-pad"
              />
              <InputField
                label="Senha"
                icon="lock-closed-outline"
                placeholder="••••••••••"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
                showSecure={mostrarSenha}
                onToggleSecure={() => setMostrarSenha((v) => !v)}
              />
            </View>

            {/* Checkbox de termos */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAceiteTermos((v) => !v)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, aceiteTermos && styles.checkboxChecked]}>
                {aceiteTermos && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
              </View>
              <Text style={styles.termsText}>
                Li e aceito os <Text style={styles.termsLink}>Termos de Uso</Text> e a{' '}
                <Text style={styles.termsLink}>Política de Privacidade</Text>
              </Text>
            </TouchableOpacity>

            {/* Botão Criar Conta */}
            <TouchableOpacity
              style={[styles.button, !aceiteTermos && styles.buttonDisabled]}
              disabled={!aceiteTermos}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>Criar Conta</Text>
              <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
            </TouchableOpacity>

            {/* Rodapé */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Já tem uma conta? </Text>
              <TouchableOpacity onPress={() => navigation?.navigate('Login')}>
                <Text style={styles.footerLink}>Entrar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    marginTop: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  title: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stepsContainer: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 10,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  stepBar: {
    width: '100%',
    height: 5,
    borderRadius: 99,
  },
  stepBarActive: {
    backgroundColor: COLORS.primary,
  },
  stepBarInactive: {
    backgroundColor: COLORS.stepInactive,
  },
  stepLabel: {
    fontSize: 12,
  },
  stepLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  stepLabelInactive: {
    color: COLORS.textSecondary,
  },
  card: {
    marginTop: 24,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fieldWrapper: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 48,
    height: 52,
    backgroundColor: COLORS.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 52,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  eyeButton: {
    paddingHorizontal: 14,
    height: 52,
    justifyContent: 'center',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  button: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 99,
    height: 56,
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
});
