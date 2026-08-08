import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';

interface SegmentedControlProps<T extends string> {
  opcoes: { chave: T; label: string }[];
  valor: T;
  onChange: (chave: T) => void;
}

/**
 * Pill dividida em duas ou mais opções — seção 3.4 do Design System.
 * Usada para alternar estados dentro da mesma tela (ex: "Próximos" /
 * "Já realizados" em Meus Eventos).
 */
export function SegmentedControl<T extends string>({
  opcoes,
  valor,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {opcoes.map((opcao) => {
        const ativo = opcao.chave === valor;
        return (
          <TouchableOpacity
            key={opcao.chave}
            style={[styles.segmento, ativo && styles.segmentoAtivo]}
            onPress={() => onChange(opcao.chave)}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
          >
            <Text style={[styles.label, ativo ? styles.labelAtivo : styles.labelInativo]}>
              {opcao.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.accentOlive,
    backgroundColor: colors.surfaceCard,
    overflow: 'hidden',
  },
  segmento: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    borderRadius: radius.full,
  },
  segmentoAtivo: {
    backgroundColor: colors.accentOlive,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  labelAtivo: {
    color: colors.white,
  },
  labelInativo: {
    color: colors.textPrimary,
  },
});
