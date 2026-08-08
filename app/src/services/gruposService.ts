import gruposMock from '../mocks/grupos.json';
import usuariosMock from '../mocks/usuarios.json';

/** Pessoa referenciada por outras entidades (líder, membro). */
export interface Pessoa {
  id: string;
  nome: string;
  fotoUrl: string | null;
  papel: string;
}

/** Grupo como está armazenado — guarda apenas as chaves estrangeiras. */
interface GrupoBruto {
  id: string;
  nome: string;
  categoria: string;
  liderIds: string[];
  /** 0 = domingo … 6 = sábado. A formatação é responsabilidade da tela. */
  diaSemana: number;
  /** "HH:mm" em 24h. */
  horario: string;
  bairro: string;
  faixaEtaria: string;
  imagemUrl: string | null;
  descricao: string;
  aceitaNovosMembros: boolean;
  membroIds: string[];
}

/** Grupo já com as relações resolvidas — é o que as telas consomem. */
export interface Grupo extends Omit<GrupoBruto, 'liderIds'> {
  lideres: Pessoa[];
}

/**
 * Resolve a chave estrangeira `liderIds` → registros de `usuarios`.
 * É o mesmo join que a API faria antes de devolver o recurso, feito aqui
 * para que a tela receba o dado pronto.
 */
function resolverLideres(grupo: GrupoBruto): Grupo {
  const { liderIds, ...resto } = grupo;
  const usuarios = usuariosMock as Pessoa[];
  return {
    ...resto,
    lideres: liderIds
      .map((id) => usuarios.find((usuario) => usuario.id === id))
      .filter((usuario): usuario is Pessoa => Boolean(usuario)),
  };
}

export async function getGrupos(): Promise<Grupo[]> {
  // HOJE: retorna o JSON local
  return (gruposMock as GrupoBruto[]).map(resolverLideres);
}

export async function getGrupoPorId(id: string): Promise<Grupo | undefined> {
  const grupos = await getGrupos();
  return grupos.find((grupo) => grupo.id === id);
}

/**
 * Grupos em que o usuário está vinculado (RF-032: pode ser mais de um).
 * Alimenta a seção "Meus Grupos" do Perfil (RF-091).
 */
export async function getMeusGrupos(usuarioId: string): Promise<Grupo[]> {
  const grupos = await getGrupos();
  return grupos.filter((grupo) => grupo.membroIds.includes(usuarioId));
}
