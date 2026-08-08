import { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { ImagemComFallback } from './ImagemComFallback';
import { colors, spacing, fontSize, radius } from '@constants/index';
import type { Versiculo } from '@services/versiculosService';

interface PalavraDoDiaCarrosselProps {
  versiculos: Versiculo[];
  /** Margem horizontal da tela, para calcular a largura de cada slide. */
  paddingHorizontal: number;
}

/** Carrossel "Palavra do Dia" com múltiplos slides (RF-003). */
export function PalavraDoDiaCarrossel({
  versiculos,
  paddingHorizontal,
}: PalavraDoDiaCarrosselProps) {
  const { width } = useWindowDimensions();
  const larguraSlide = width - paddingHorizontal * 2;
  const [indiceAtual, setIndiceAtual] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const indice = Math.round(e.nativeEvent.contentOffset.x / larguraSlide);
    if (indice !== indiceAtual) setIndiceAtual(indice);
  }

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
      >
        {versiculos.map((versiculo) => (
          <ImagemComFallback
            key={versiculo.id}
            uri={versiculo.imagemUrl}
            style={[styles.slide, { width: larguraSlide }]}
            iconSize={40}
          >
            {/* Sem imagem o card fica navy sólido; com imagem, o navy vira véu. */}
            <View style={styles.scrim} />
            <View style={styles.content}>
              <Text style={styles.label}>PALAVRA DO DIA</Text>
              <Text style={styles.texto}>{versiculo.texto}</Text>
              <Text style={styles.referencia}>{versiculo.referencia}</Text>
            </View>
          </ImagemComFallback>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {versiculos.map((versiculo, index) => (
          <View key={versiculo.id} style={[styles.dot, index === indiceAtual && styles.dotAtivo]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: {
    height: 230,
    borderRadius: radius.xl,
    justifyContent: 'center',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 17, 32, 0.82)',
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.accentGold,
  },
  texto: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 30,
  },
  referencia: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accentGold,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.stepInactive,
  },
  dotAtivo: {
    backgroundColor: colors.accentOlive,
  },
});
