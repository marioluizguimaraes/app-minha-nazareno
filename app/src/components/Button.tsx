import { Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'destrutivo';
  /** Ícone opcional ao lado do rótulo. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Lado do ícone. Botões de avanço usam `direita`; ações, `esquerda`. */
  iconPosition?: 'esquerda' | 'direita';
  disabled?: boolean;
  loading?: boolean;
}

const CORES_DO_CONTEUDO = {
  primary: colors.textOnDark,
  secondary: colors.accentOlive,
  destrutivo: colors.accentNotification,
};

/**
 * Botão pill do Design System (seção 3.4).
 * `primary` = fundo verde-oliva; `secondary` = borda, fundo transparente;
 * `destrutivo` = borda e texto em vermelho/bordô (ex: sair da conta).
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'direita',
  disabled = false,
  loading = false,
}: ButtonProps) {
  const contentColor = CORES_DO_CONTEUDO[variant];
  const isInactive = disabled || loading;
  const glifo = icon && <Ionicons name={icon} size={20} color={contentColor} />;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'destrutivo' && styles.destrutivo,
        isInactive && styles.inactive,
      ]}
      onPress={onPress}
      disabled={isInactive}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive }}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {iconPosition === 'esquerda' && glifo}
          <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
          {iconPosition === 'direita' && glifo}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    height: 56,
    gap: spacing.md,
  },
  primary: {
    backgroundColor: colors.accentOlive,
    shadowColor: colors.accentOlive,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  secondary: {
    borderWidth: 1.5,
    borderColor: colors.accentOlive,
    backgroundColor: colors.transparent,
  },
  destrutivo: {
    borderWidth: 1.5,
    borderColor: colors.accentNotification,
    backgroundColor: colors.transparent,
  },
  inactive: {
    opacity: 0.5,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
