import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { BlocoTexto } from '@services/estudosService';

interface CorpoEstudoProps {
  blocos: BlocoTexto[];
}

/**
 * Renderiza o corpo de um devocional ou pregação.
 *
 * O texto vem do dado como blocos tipados, e não como HTML ou markdown:
 * assim a tipografia de leitura longa fica sob controle do Design System,
 * e citações bíblicas podem ser destacadas no meio do texto (RF-052).
 */
export function CorpoEstudo({ blocos }: CorpoEstudoProps) {
  return (
    <View style={styles.container}>
      {blocos.map((bloco, index) => {
        if (bloco.tipo === 'subtitulo') {
          return (
            <Text key={index} style={styles.subtitulo}>
              {bloco.texto}
            </Text>
          );
        }

        if (bloco.tipo === 'citacao') {
          return (
            <View key={index} style={styles.citacao}>
              <Text style={styles.citacaoTexto}>“{bloco.texto}”</Text>
              {bloco.referencia && <Text style={styles.citacaoReferencia}>{bloco.referencia}</Text>}
            </View>
          );
        }

        return (
          <Text key={index} style={styles.paragrafo}>
            {bloco.texto}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  paragrafo: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 26,
  },
  subtitulo: {
    marginTop: spacing.md,
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  citacao: {
    gap: spacing.sm,
    backgroundColor: colors.surfaceCard,
    borderLeftWidth: 4,
    borderLeftColor: colors.accentOlive,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  citacaoTexto: {
    fontSize: fontSize.md,
    fontStyle: 'italic',
    color: colors.textPrimary,
    lineHeight: 26,
  },
  citacaoReferencia: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.accentOlive,
  },
});
