import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { colors, radius } from '@constants/index';

interface ProgressBarProps {
  /** Progresso de 0 a 1. Valores fora da faixa são limitados. */
  progresso: number;
  /** `claro` = sobre fundo claro; `sobreNavy` = dourado sobre card navy. */
  variant?: 'claro' | 'sobreNavy';
  altura?: number;
  style?: StyleProp<ViewStyle>;
}

/** Barra de progresso linear — Fase 0 (séries de estudo, campanhas, Pix). */
export function ProgressBar({ progresso, variant = 'claro', altura = 8, style }: ProgressBarProps) {
  const preenchido = Math.min(1, Math.max(0, progresso));
  const sobreNavy = variant === 'sobreNavy';

  return (
    <View
      style={[
        styles.trilha,
        sobreNavy ? styles.trilhaSobreNavy : styles.trilhaClara,
        { height: altura, borderRadius: altura / 2 },
        style,
      ]}
    >
      <View
        style={[
          styles.preenchimento,
          sobreNavy ? styles.preenchimentoSobreNavy : styles.preenchimentoClaro,
          { width: `${preenchido * 100}%`, borderRadius: altura / 2 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  trilha: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: radius.full,
  },
  trilhaClara: {
    backgroundColor: colors.iconBg,
  },
  trilhaSobreNavy: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  preenchimento: {
    height: '100%',
  },
  preenchimentoClaro: {
    backgroundColor: colors.accentOlive,
  },
  preenchimentoSobreNavy: {
    backgroundColor: colors.accentGold,
  },
});
