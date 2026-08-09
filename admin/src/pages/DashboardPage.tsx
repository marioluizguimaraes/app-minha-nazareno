import { Button } from '@components/ui/button';

/**
 * Placeholder da Visão Geral (Dashboard analítico) — confirma que o
 * projeto está corretamente configurado (Tailwind, tokens, path aliases,
 * roteamento). Os KPIs, gráficos e listas reais (seção 6.1 dos
 * requisitos) entram numa fase seguinte.
 */
export function DashboardPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Visão Geral</h1>
      <p className="text-text-secondary">
        Projeto configurado com sucesso. Esta página será substituída pelo dashboard analítico.
      </p>
      <Button>Ação de exemplo</Button>
    </section>
  );
}
