import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface InputProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Campo de senha: exibe o botão de olho para revelar/ocultar. */
  secure?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'words';
  /**
   * `preenchido` = fundo cinza claro com ícone em círculo bege (Cadastro).
   * `contornado` = fundo branco com borda fina e ícone solto (Login).
   */
  variant?: 'preenchido' | 'contornado';
}

/**
 * Campo de formulário do Design System (seção 3.4): sem borda dura,
 * fundo cinza muito claro e ícone circular bege à esquerda.
 * A visibilidade da senha é estado interno — a tela não precisa gerenciá-la.
 */
export function Input({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  secure = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  variant = 'preenchido',
}: InputProps) {
  const [revealed, setRevealed] = useState(false);
  const contornado = variant === 'contornado';

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.row, contornado && styles.rowContornado]}>
        <View style={[styles.iconContainer, contornado && styles.iconContainerContornado]}>
          <Ionicons
            name={icon}
            size={20}
            color={contornado ? colors.textSecondary : colors.textPrimary}
          />
        </View>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !revealed}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
        {secure && (
          <TouchableOpacity
            onPress={() => setRevealed((v) => !v)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Ionicons
              name={revealed ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  rowContornado: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconContainer: {
    width: 48,
    height: 52,
    backgroundColor: colors.iconBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerContornado: {
    backgroundColor: colors.transparent,
  },
  input: {
    flex: 1,
    height: 52,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  eyeButton: {
    paddingHorizontal: spacing.lg,
    height: 52,
    justifyContent: 'center',
  },
});
