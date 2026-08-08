import { ReactNode } from 'react';
import { ImageBackground, SafeAreaView, StyleSheet } from 'react-native';
import { colors } from '@constants/index';

const BACKGROUNDS = {
  form: require('../../assets/images/bg/bg-cadastro.png'),
  success: require('../../assets/images/bg/bg-cadastro-confirmado.png'),
};

interface AuthBackgroundProps {
  children: ReactNode;
  /** `form` = blob discreto no canto; `success` = blob amplo de celebração. */
  variant?: keyof typeof BACKGROUNDS;
}

/**
 * Fundo das telas de Login/Cadastro: creme quente com o elemento decorativo
 * orgânico (blob laranja/dourado) descrito na seção 3.3 do Design System.
 */
export function AuthBackground({ children, variant = 'form' }: AuthBackgroundProps) {
  return (
    <ImageBackground source={BACKGROUNDS[variant]} style={styles.background} resizeMode="cover">
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    // Cobre a tela enquanto a imagem carrega e em proporções diferentes da do PNG.
    backgroundColor: colors.bgPrimary,
  },
  safe: {
    flex: 1,
  },
});
