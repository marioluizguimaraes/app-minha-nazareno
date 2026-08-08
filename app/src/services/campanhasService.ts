import campanhasMock from '../mocks/campanhas.json';

export interface Campanha {
  id: string;
  nome: string;
  descricao: string;
  imagemUrl: string | null;
  /** Número puro — a formatação de moeda é responsabilidade da tela. */
  valorArrecadado: number;
  valorMeta: number;
  /** ISO 8601. */
  dataEncerramento: string;
  textoMotivacional: string;
  valoresSugeridos: number[];
  ativa: boolean;
}

export async function getCampanhas(): Promise<Campanha[]> {
  // HOJE: retorna o JSON local
  return campanhasMock as Campanha[];
}

/** Campanhas ativas, para a tela de seleção (RF-040a). */
export async function getCampanhasAtivas(): Promise<Campanha[]> {
  const campanhas = await getCampanhas();
  return campanhas.filter((campanha) => campanha.ativa);
}

export async function getCampanhaPorId(id: string): Promise<Campanha | undefined> {
  const campanhas = await getCampanhas();
  return campanhas.find((campanha) => campanha.id === id);
}
