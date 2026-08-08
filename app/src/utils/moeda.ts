/**
 * Formatação de valores monetários.
 *
 * Os mocks guardam valores como número puro (200.00), como uma API real
 * devolveria. A conversão para "R$ 200,00" acontece só na apresentação.
 */

/** Ex: 1240 → "R$ 1.240,00". */
export function formatarMoeda(valor: number) {
  return `R$ ${formatarValor(valor)}`;
}

/** Ex: 1240 → "1.240,00" (sem o símbolo, para campos que já exibem "R$"). */
export function formatarValor(valor: number) {
  return valor
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Ex: 6500 de 10000 → "R$ 6.500" (arredondado, como nos cards de campanha). */
export function formatarMoedaCurta(valor: number) {
  return `R$ ${Math.round(valor).toLocaleString('pt-BR')}`;
}

/**
 * Converte o texto digitado no campo de valor em número.
 * O campo funciona por centavos: cada dígito empurra o valor para a esquerda,
 * então "1", "2", "3" vira 1,23 — o padrão de teclado numérico de apps
 * financeiros, sem precisar digitar a vírgula.
 */
export function digitosParaValor(texto: string) {
  const digitos = texto.replace(/\D/g, '').slice(0, 9);
  return digitos ? Number(digitos) / 100 : 0;
}
