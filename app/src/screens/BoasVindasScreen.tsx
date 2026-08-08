import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthBackground, Button } from '@components/index';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { CadastroScreenProps } from '@navigation/types';

/**
 * Boas-vindas pós-cadastro.
 * Tela de celebração, sem header nem indicador de progresso.
 * Acesso: conclusão do cadastro · Navega para: Início (Home).
 */
export default function BoasVindasScreen({ navigation }: CadastroScreenProps<'BoasVindas'>) {
  return (
    <AuthBackground variant="success">
      <View style={styles.container}>
        <View style={styles.celebration}>
          {/* Confetes decorativos ao redor do selo de sucesso */}
          <Image
            source={require('../../assets/images/bg/confetes.png')}
            style={styles.confetti}
            resizeMode="contain"
          />
          <View style={styles.checkCircle}>
            <Ionicons name="checkmark" size={72} color={colors.textOnDark} />
          </View>
        </View>

        <Text style={styles.title}>Bem-vindo à{'\n'}família Nazasul!</Text>
        <Text style={styles.subtitle}>
          Sua conta foi criada com sucesso.{'\n'}
          Estamos muito felizes em ter você com a gente
        </Text>

        <View style={styles.notificationCard}>
          <View style={styles.bellIcon}>
            <Ionicons name="notifications-outline" size={22} color={colors.accentOlive} />
          </View>
          <Text style={styles.notificationText}>
            Ative as notificações para não perder nenhum evento
          </Text>
          <TouchableOpacity style={styles.activateButton} activeOpacity={0.8}>
            <Text style={styles.activateLabel}>Ativar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.action}>
          {/* `replace` para que o botão físico de voltar não retorne ao cadastro. */}
          <Button
            label="Ir para o Início"
            icon="arrow-forward"
            onPress={() => navigation.replace('App')}
          />
        </View>
      </View>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['2xl'],
    alignItems: 'center',
  },
  celebration: {
    marginTop: spacing['3xl'],
    width: '100%',
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confetti: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  checkCircle: {
    width: 150,
    height: 150,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: spacing.xl,
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 42,
  },
  subtitle: {
    marginTop: spacing.lg,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing['2xl'],
    width: '100%',
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  bellIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  activateButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
  },
  activateLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.accentOlive,
  },
  action: {
    marginTop: 'auto',
    width: '100%',
  },
});
