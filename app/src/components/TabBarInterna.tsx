import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { colors, spacing, fontSize } from '@constants/index';

interface TabBarInternaProps<T extends string> {
  abas: { chave: T; label: string }[];
  valor: T;
  onChange: (chave: T) => void;
}

/**
 * Abas internas com sublinhado — seção 3.4 do Design System.
 *
 * Diferente das pills (`Chip`), estas organizam sub-seções dentro de uma
 * mesma tela e usam sublinhado grosso em vez de fundo preenchido.
 */
export function TabBarInterna<T extends string>({ abas, valor, onChange }: TabBarInternaProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {abas.map((aba) => {
        const ativa = aba.chave === valor;
        return (
          <TouchableOpacity
            key={aba.chave}
            style={styles.aba}
            onPress={() => onChange(aba.chave)}
            activeOpacity={0.7}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
          >
            <Text style={[styles.label, ativa ? styles.labelAtiva : styles.labelInativa]}>
              {aba.label}
            </Text>
            <View style={[styles.sublinhado, ativa && styles.sublinhadoAtivo]} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing['2xl'],
    paddingRight: spacing.xl,
  },
  aba: {
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    fontSize: fontSize.md,
  },
  labelAtiva: {
    color: colors.accentOlive,
    fontWeight: '700',
  },
  labelInativa: {
    color: colors.textSecondary,
  },
  sublinhado: {
    height: 3,
    width: '100%',
    borderRadius: 2,
    backgroundColor: colors.transparent,
  },
  sublinhadoAtivo: {
    backgroundColor: colors.accentOlive,
  },
});
