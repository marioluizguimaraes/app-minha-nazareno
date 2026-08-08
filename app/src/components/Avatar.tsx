import { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, radius } from '@constants/index';

interface AvatarProps {
  nome: string;
  fotoUrl?: string | null;
  /** Diâmetro em dp. */
  size?: number;
}

/** Iniciais do primeiro e do último nome. Ex: "Ana Beatriz Souza" → "AS". */
function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
}

/**
 * Avatar circular — Fase 0 do plano.
 *
 * Diferente do `ImagemComFallback` (usado em imagens de conteúdo), a ausência
 * de foto de pessoa cai em iniciais, não no ícone genérico: é mais legível e
 * identifica quem é mesmo sem imagem.
 */
export function Avatar({ nome, fotoUrl, size = 48 }: AvatarProps) {
  const [falhou, setFalhou] = useState(false);
  const mostrarFoto = Boolean(fotoUrl) && !falhou;
  const dimensoes = { width: size, height: size, borderRadius: size / 2 };

  if (mostrarFoto) {
    return (
      <Image
        source={{ uri: fotoUrl as string }}
        style={[styles.base, dimensoes]}
        onError={() => setFalhou(true)}
      />
    );
  }

  return (
    <View style={[styles.base, styles.fallback, dimensoes]}>
      <Text style={[styles.iniciais, { fontSize: size * 0.36 }]}>{iniciais(nome)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.iconBg,
    borderRadius: radius.full,
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciais: {
    fontWeight: '700',
    color: colors.accentOlive,
  },
});
