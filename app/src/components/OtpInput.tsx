import { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { colors, spacing, radius } from '@constants/index';

interface OtpInputProps {
  /** Quantidade de dígitos. Padrão 6 (RF-013a). */
  length?: number;
  value: string;
  onChangeText: (code: string) => void;
}

/**
 * Caixas de dígito para código OTP, com avanço e retrocesso automáticos
 * entre os campos. O valor é mantido como uma única string pela tela.
 */
export function OtpInput({ length = 6, value, onChangeText }: OtpInputProps) {
  const inputs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const digits = value.padEnd(length).slice(0, length).split('');

  function setDigit(index: number, digit: string) {
    const next = digits.map((d, i) => (i === index ? digit : d));
    onChangeText(next.join('').trimEnd());
  }

  function handleChange(index: number, text: string) {
    // Cola de código completo: distribui os dígitos pelas caixas.
    const onlyDigits = text.replace(/\D/g, '');
    if (onlyDigits.length > 1) {
      onChangeText(onlyDigits.slice(0, length));
      inputs.current[Math.min(onlyDigits.length, length - 1)]?.focus();
      return;
    }

    setDigit(index, onlyDigits || ' ');
    if (onlyDigits && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  }

  function handleKeyPress(index: number, e: NativeSyntheticEvent<TextInputKeyPressEventData>) {
    // Backspace numa caixa já vazia volta o foco para a anterior.
    if (e.nativeEvent.key === 'Backspace' && !digits[index].trim() && index > 0) {
      inputs.current[index - 1]?.focus();
      setDigit(index - 1, ' ');
    }
  }

  return (
    <View style={styles.container}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          style={[styles.box, focusedIndex === index && styles.boxFocused]}
          value={digit.trim()}
          onChangeText={(text) => handleChange(index, text)}
          onKeyPress={(e) => handleKeyPress(index, e)}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() => setFocusedIndex(null)}
          keyboardType="number-pad"
          maxLength={length}
          selectTextOnFocus
          accessibilityLabel={`Dígito ${index + 1} de ${length}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  box: {
    flex: 1,
    height: 60,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.stepInactive,
    backgroundColor: colors.inputBg,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  boxFocused: {
    borderColor: colors.accentOlive,
    backgroundColor: colors.surfaceCard,
  },
});
