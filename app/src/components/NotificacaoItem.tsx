import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { diaAbreviadoEHora, horaHHMM } from '@utils/data';
import type { CategoriaNotificacao, Notificacao } from '@services/notificacoesService';

const ICONES_CATEGORIA: Record<CategoriaNotificacao, keyof typeof Ionicons.glyphMap> = {
  eventos: 'calendar-outline',
  avisos: 'megaphone-outline',
  dizimos: 'heart-outline',
  grupos: 'people-outline',
  estudos: 'book-outline',
  aoVivo: 'play-outline',
};

interface NotificacaoItemProps {
  notificacao: Notificacao;
  /** "Hoje" mostra hora curta ("09:15"); os demais períodos, dia + hora ("Ter • 21:10"). */
  mostrarDia?: boolean;
  onPress?: () => void;
}

/**
 * Card de notificação — Central de Notificações (RF-072).
 * Distinção visual clara entre lida/não lida: a não lida ganha fundo branco
 * com sombra e o indicador (bolinha) de status; a lida fica com o fundo
 * neutro, sem destaque.
 */
export function NotificacaoItem({ notificacao, mostrarDia = false, onPress }: NotificacaoItemProps) {
  const naoLida = !notificacao.lida;
  // Só faz sentido sinalizar "abrir" quando a notificação de fato aponta
  // para um conteúdo navegável (evento, aviso, grupo, estudo ou histórico).
  const navegavel = notificacao.tipoConteudo !== null;

  return (
    <TouchableOpacity
      style={[styles.card, naoLida ? styles.cardNaoLida : styles.cardLida]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.icon}>
        <Ionicons name={ICONES_CATEGORIA[notificacao.categoria]} size={22} color={colors.accentOlive} />
      </View>

      <View style={styles.textos}>
        <Text style={[styles.titulo, naoLida && styles.tituloNaoLida]} numberOfLines={1}>
          {notificacao.titulo}
        </Text>
        <Text style={styles.mensagem} numberOfLines={2}>
          {notificacao.mensagem}
        </Text>
      </View>

      <View style={styles.direita}>
        <View style={styles.direitaTopo}>
          {naoLida && <View style={styles.dot} />}
          <Text style={styles.hora}>
            {mostrarDia ? diaAbreviadoEHora(notificacao.dataHora) : horaHHMM(notificacao.dataHora)}
          </Text>
        </View>
        {navegavel && (
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  cardNaoLida: {
    backgroundColor: colors.surfaceCard,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardLida: {
    backgroundColor: colors.divider,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  titulo: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  tituloNaoLida: {
    fontWeight: '800',
  },
  mensagem: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  direita: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  direitaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.accentOlive,
  },
  hora: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
});
