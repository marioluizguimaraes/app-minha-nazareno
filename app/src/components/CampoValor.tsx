import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';
import { formatarValor, digitosParaValor } from '@utils/moeda';

interface CampoValorProps {
  valor: number;
  onChange: (valor: number) => void;
}

/**
 * Campo de valor monetário (RF-041): prefixo "R$" fixo e o número em destaque.
 * A digitação é por centavos — ver `digitosParaValor`.
 */
export function CampoValor({ valor, onChange }: CampoValorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.prefixo}>R$</Text>
      <View style={styles.separador} />
      <TextInput
        style={styles.input}
        value={formatarValor(valor)}
        onChangeText={(texto) => onChange(digitosParaValor(texto))}
        keyboardType="number-pad"
        selectTextOnFocus
        accessibilityLabel="Valor da contribuição"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  prefixo: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.textSecondary,
  },
  separador: {
    width: 1,
    height: 44,
    backgroundColor: colors.border,
  },
  input: {
    minWidth: 150,
    fontSize: 46,
    fontWeight: '800',
    color: colors.textPrimary,
    padding: 0,
  },
});
