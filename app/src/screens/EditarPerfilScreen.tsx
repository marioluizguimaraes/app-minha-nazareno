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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, BackButton, BrandBadge, Button, Card, Input } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { getUsuario, atualizarUsuario, type Usuario } from '@services/usuarioService';
import { dataCurtaBR, isoDeDataCurtaBR } from '@utils/data';
import { formatarTelefone, formatarDataBR } from '@utils/mascaras';
import type { InicioScreenProps } from '@navigation/types';

/** Editar Perfil (RF-090): nome, e-mail, telefone e data de nascimento. */
export default function EditarPerfilScreen({ navigation }: InicioScreenProps<'EditarPerfil'>) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  /** Mantido em "DD/MM/AAAA" enquanto digitado; convertido para ISO só ao salvar. */
  const [dataNascimento, setDataNascimento] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const atual = await getUsuario();
    setUsuario(atual);
    setNome(atual.nome);
    setEmail(atual.email);
    setTelefone(atual.telefone);
    setDataNascimento(dataCurtaBR(atual.dataNascimento));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function alterarFoto() {
    Alert.alert('Alterar foto', 'Esta funcionalidade será construída em uma fase futura.');
  }

  const podeSalvar = Boolean(
    nome.trim() && email.includes('@') && telefone && isoDeDataCurtaBR(dataNascimento),
  );

  async function salvar() {
    const isoNascimento = isoDeDataCurtaBR(dataNascimento);
    if (!isoNascimento) {
      Alert.alert('Data inválida', 'Confira o dia, mês e ano da sua data de nascimento.');
      return;
    }

    setSalvando(true);
    try {
      await atualizarUsuario({ nome, email, telefone, dataNascimento: isoNascimento });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Não foi possível salvar', (error as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  if (!usuario) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <BrandBadge />

          <View style={styles.header}>
            <BackButton onPress={() => navigation.goBack()} />
            <Text style={styles.pageTitle}>Editar Perfil</Text>
          </View>

          <View style={styles.avatarWrapper}>
            <Avatar nome={usuario.nome} fotoUrl={usuario.fotoUrl} size={110} />
            <TouchableOpacity
              style={styles.cameraButton}
              accessibilityRole="button"
              accessibilityLabel="Alterar foto"
              onPress={alterarFoto}
            >
              <Ionicons name="camera-outline" size={18} color={colors.accentOlive} />
            </TouchableOpacity>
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
              label="Data de nascimento"
              icon="calendar-outline"
              placeholder="DD/MM/AAAA"
              value={dataNascimento}
              onChangeText={(t) => setDataNascimento(formatarDataBR(t))}
              keyboardType="phone-pad"
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      <SafeAreaView style={styles.footerSafe}>
        <View style={styles.footer}>
          <Button
            label="Salvar Alterações"
            disabled={!podeSalvar}
            loading={salvando}
            onPress={salvar}
          />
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
  flex: {
    flex: 1,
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
  avatarWrapper: {
    alignSelf: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  cameraButton: {
    position: 'absolute',
    right: -4,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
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
