/**
 * Perfis de acesso do painel administrativo — ver seção 3 de
 * `docs/tecnica/requisitos/requisitos-funcionais-painel-admin.md`.
 *
 * Não confundir com os perfis do app mobile (membro/visitante): estes são
 * exclusivos de quem usa o painel.
 */
export type PapelAdmin =
  | 'administrador_geral'
  | 'secretaria'
  | 'tesouraria'
  | 'lider_ministerio'
  | 'lider_grupo'
  | 'editor_conteudo';

export interface UsuarioAdmin {
  id: string;
  nome: string;
  email: string;
  papeis: PapelAdmin[];
  ativo: boolean;
}

export interface SessaoAdmin {
  usuario: UsuarioAdmin;
  token: string;
  expiraEm: string;
}
