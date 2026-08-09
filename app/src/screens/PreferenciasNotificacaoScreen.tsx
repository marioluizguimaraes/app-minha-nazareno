import { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BackButton, BrandBadge, Button, ToggleItem } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import {
  getPreferencias,
  salvarPreferencias,
  type CategoriaNotificacao,
  type PreferenciasNotificacao,
} from '@services/notificacoesService';
import type { InicioScreenProps } from '@navigation/types';

const CATEGORIAS: {
  chave: CategoriaNotificacao;
  label: string;
  descricao: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { chave: 'eventos', label: 'Eventos', descricao: 'Lembretes de eventos confirmados', icon: 'calendar-outline' },
  { chave: 'avisos', label: 'Avisos', descricao: 'Novos avisos e campanhas da igreja', icon: 'megaphone-outline' },
  {
    chave: 'dizimos',
    label: 'Dízimos e Ofertas',
    descricao: 'Confirmações de pagamento e recibos',
    icon: 'heart-outline',
  },
  {
    chave: 'grupos',
    label: 'Pequenos Grupos',
    descricao: 'Atualizações do seu grupo',
    icon: 'people-outline',
  },
  {
    chave: 'estudos',
    label: 'Estudos e Pregações',
    descricao: 'Novos devocionais e pregações publicadas',
    icon: 'book-outline',
  },
  {
    chave: 'aoVivo',
    label: 'Transmissões ao Vivo',
    descricao: 'Avisos quando um culto começar',
    icon: 'play-outline',
  },
];

/** Preferências de Notificação (RF-073). */
export default function PreferenciasNotificacaoScreen({
  navigation,
}: InicioScreenProps<'Preferencias'>) {
  const [preferencias, setPreferencias] = useState<PreferenciasNotificacao | null>(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const atuais = await getPreferencias();
    setPreferencias(atuais);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function alternarCategoria(chave: CategoriaNotificacao, valor: boolean) {
    setPreferencias((atual) =>
      atual ? { ...atual, categorias: { ...atual.categorias, [chave]: valor } } : atual,
    );
  }

  function alternarCanal(chave: keyof PreferenciasNotificacao['canais'], valor: boolean) {
    setPreferencias((atual) =>
      atual ? { ...atual, canais: { ...atual.canais, [chave]: valor } } : atual,
    );
  }

  async function salvar() {
    if (!preferencias) return;
    setSalvando(true);
    try {
      await salvarPreferencias(preferencias);
      navigation.goBack();
    } finally {
      setSalvando(false);
    }
  }

  if (!preferencias) {
    return (
      <SafeAreaView style={[styles.safe, styles.centro]}>
        <ActivityIndicator color={colors.accentOlive} />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <BrandBadge />

        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.pageTitle}>Preferências de Notificação</Text>
        </View>

        <View style={styles.avisoCard}>
          <View style={styles.avisoIcone}>
            <Ionicons name="notifications-outline" size={22} color={colors.accentOlive} />
          </View>
          <Text style={styles.avisoTexto}>
            Escolha quais tipos de notificação você quer receber. Você pode alterar isso quando
            quiser.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Categorias</Text>
        <View style={styles.grupoCard}>
          {CATEGORIAS.map((categoria, index) => (
            <ToggleItem
              key={categoria.chave}
              label={categoria.label}
              descricao={categoria.descricao}
              icon={categoria.icon}
              value={preferencias.categorias[categoria.chave]}
              onValueChange={(valor) => alternarCategoria(categoria.chave, valor)}
              ultimo={index === CATEGORIAS.length - 1}
            />
          ))}
        </View>

        <Text style={styles.sectionTitle}>Canais</Text>
        <View style={styles.grupoCard}>
          <ToggleItem
            label="Notificações Push"
            descricao="Receber no seu dispositivo"
            icon="phone-portrait-outline"
            value={preferencias.canais.push}
            onValueChange={(valor) => alternarCanal('push', valor)}
          />
          <ToggleItem
            label="E-mail"
            descricao="Receber um resumo semanal por e-mail"
            icon="mail-outline"
            value={preferencias.canais.email}
            onValueChange={(valor) => alternarCanal('email', valor)}
            ultimo
          />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.footerSafe}>
        <View style={styles.footer}>
          <Button label="Salvar Preferências" loading={salvando} onPress={salvar} />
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
  avisoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.iconBg,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  avisoIcone: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avisoTexto: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  grupoCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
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
