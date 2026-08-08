import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { recorrenciaSemanal } from '@utils/data';
import type { Grupo } from '@services/gruposService';

interface GrupoResumoCardProps {
  grupo: Grupo;
  onPress?: () => void;
}

/**
 * Card de resumo navy (seção 3.4): label dourado + informação em branco.
 * Usado na lista horizontal "Meus Grupos" do Perfil (RF-091).
 */
export function GrupoResumoCard({ grupo, onPress }: GrupoResumoCardProps) {
  const rotuloLider = grupo.lideres.length > 1 ? 'Líderes' : 'Líder';
  const nomesLideres = grupo.lideres.map((lider) => lider.nome).join(' e ');

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <Text style={styles.categoria}>{grupo.categoria.toUpperCase()}</Text>
      <Text style={styles.nome} numberOfLines={1}>
        {grupo.nome}
      </Text>

      <View style={styles.metaRow}>
        <Ionicons name="person-outline" size={16} color={colors.white} />
        <Text style={styles.metaText} numberOfLines={1}>
          {rotuloLider}: {nomesLideres}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.white} />
          <Text style={styles.metaText}>{recorrenciaSemanal(grupo.diaSemana, grupo.horario)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.white} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 300,
    backgroundColor: colors.accentDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  categoria: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.accentGold,
  },
  nome: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.white,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  metaText: {
    flexShrink: 1,
    fontSize: fontSize.sm,
    color: colors.white,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
