import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MinisterioCategoriaBadge } from './MinisterioCategoriaBadge';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { diaSemanaEDataEHora } from '@utils/data';
import type { Escala } from '@services/ministeriosService';

const STATUS_INFO: Record<
  Escala['status'],
  { label: string; icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  confirmado: { label: 'Confirmado', icon: 'checkmark-circle', color: colors.accentOlive },
  aguardando_confirmacao: { label: 'Aguardando confirmação', icon: 'time', color: colors.accentGold },
  indisponivel: { label: 'Indisponível', icon: 'close-circle', color: colors.accentNotification },
};

interface EscalaCardProps {
  escala: Escala;
  onConfirmar?: () => void;
  onAvisarIndisponibilidade?: () => void;
  onAbrirMenu?: () => void;
  salvando?: boolean;
}

/**
 * Card de escala de serviço — Minha Escalação (RF-106, RF-107, RF-108).
 * Borda esquerda colorida por ministério, função exibida quando houver,
 * e ações para confirmar presença ou avisar indisponibilidade.
 */
export function EscalaCard({
  escala,
  onConfirmar,
  onAvisarIndisponibilidade,
  onAbrirMenu,
  salvando = false,
}: EscalaCardProps) {
  const status = STATUS_INFO[escala.status];

  return (
    <View style={styles.card}>
      <View style={styles.topo}>
        <MinisterioCategoriaBadge
          categoria={escala.ministerio.categoria}
          label={escala.ministerio.categoriaLabel}
        />
        {onAbrirMenu && (
          <TouchableOpacity
            style={styles.menuBotao}
            onPress={onAbrirMenu}
            accessibilityRole="button"
            accessibilityLabel="Mais opções"
          >
            <Ionicons name="ellipsis-vertical" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.data}>{diaSemanaEDataEHora(escala.dataHora)}</Text>

      <View style={styles.metaRow}>
        <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.metaText}>Função: {escala.funcao}</Text>
      </View>

      <View style={styles.statusRow}>
        <Ionicons name={status.icon} size={16} color={status.color} />
        <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
      </View>

      <View style={styles.acoesRow}>
        <TouchableOpacity
          style={[styles.acaoBotao, styles.acaoPrimaria, salvando && styles.acaoDesabilitada]}
          onPress={onConfirmar}
          disabled={salvando}
          accessibilityRole="button"
        >
          <Ionicons name="checkmark-circle-outline" size={16} color={colors.white} />
          <Text style={styles.acaoPrimariaLabel}>Confirmar presença</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.acaoBotao, styles.acaoSecundaria, salvando && styles.acaoDesabilitada]}
          onPress={onAvisarIndisponibilidade}
          disabled={salvando}
          accessibilityRole="button"
        >
          <Text style={styles.acaoSecundariaLabel}>Avisar indisponibilidade</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuBotao: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  data: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  acoesRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  acaoBotao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    height: 40,
    borderRadius: radius.full,
  },
  acaoPrimaria: {
    backgroundColor: colors.accentOlive,
  },
  acaoPrimariaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.white,
  },
  acaoSecundaria: {
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  acaoSecundariaLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  acaoDesabilitada: {
    opacity: 0.5,
  },
});
