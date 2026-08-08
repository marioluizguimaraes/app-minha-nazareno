import versiculosMock from '../mocks/versiculos.json';

export interface Versiculo {
  id: string;
  texto: string;
  referencia: string;
  imagemUrl: string | null;
  /** ISO 8601 (só data) — dia a que o versículo se refere. */
  data: string;
}

/**
 * Carrossel "Palavra do Dia" (RF-003).
 * Entidade própria, separada de devocionais/estudos (RF-050+).
 */
export async function getPalavraDoDia(): Promise<Versiculo[]> {
  // HOJE: retorna o JSON local
  return versiculosMock as Versiculo[];
}
