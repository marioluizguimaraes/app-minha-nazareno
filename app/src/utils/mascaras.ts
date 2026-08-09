/** Máscaras de digitação de formulário — compartilhadas entre Cadastro e Editar Perfil. */

/** Formata dígitos digitados como telefone BR. Ex: "84999999999" → "(84) 99999-9999". */
export function formatarTelefone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Formata dígitos digitados como data BR. Ex: "22031994" → "22/03/1994". */
export function formatarDataBR(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}
