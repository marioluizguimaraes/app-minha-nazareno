import { ReactNode, useState } from 'react';
import { View, Image, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@constants/index';

interface ImagemComFallbackProps {
  /** URL vinda dos dados. Ausente, nula ou quebrada → renderiza o fallback. */
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  /** Conteúdo sobreposto à imagem (ex: título do evento sobre a foto). */
  children?: ReactNode;
  /** Tamanho do ícone do fallback. Ajustar em thumbnails pequenas. */
  iconSize?: number;
  resizeMode?: 'cover' | 'contain';
}

/**
 * Imagem de conteúdo com espaço reservado.
 *
 * Enquanto o banco de dados não existe, a maioria dos registros não tem
 * `imagemUrl`. Em vez de deixar um buraco no layout, o componente ocupa a
 * mesma área com um container cinza e o ícone de "imagem indisponível" —
 * assim o card já nasce com as dimensões finais, e quando a URL real chegar
 * do backend nada mais precisa mudar na tela.
 *
 * O fallback também cobre o caso de a URL existir mas falhar ao carregar.
 */
export function ImagemComFallback({
  uri,
  style,
  children,
  iconSize = 32,
  resizeMode = 'cover',
}: ImagemComFallbackProps) {
  const [falhou, setFalhou] = useState(false);
  const mostrarImagem = Boolean(uri) && !falhou;

  return (
    <View style={[styles.container, style]}>
      {mostrarImagem ? (
        <Image
          source={{ uri: uri as string }}
          style={StyleSheet.absoluteFill}
          resizeMode={resizeMode}
          onError={() => setFalhou(true)}
        />
      ) : (
        <View style={styles.fallback}>
          <Ionicons name="image-outline" size={iconSize} color={colors.textSecondary} />
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: colors.imagemFallbackBg,
  },
  fallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.imagemFallbackBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
