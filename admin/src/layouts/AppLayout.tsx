import { Outlet } from 'react-router-dom';

/**
 * Shell mínimo do painel (Sidebar + Topbar + conteúdo da rota).
 *
 * Esta é apenas a casca estrutural criada na configuração inicial do
 * projeto — Sidebar navy/dourado, Topbar com busca/avatar e o RBAC de
 * menu (RF-AD-002) são implementados nas próximas fases, seguindo a
 * arquitetura de informação da seção 4 dos requisitos.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-svh bg-bg-primary text-text-primary">
      <aside className="hidden w-64 shrink-0 bg-accent-dark text-text-on-dark md:block">
        <div className="p-6 text-lg font-bold text-accent-gold">Minha Nazareno</div>
      </aside>
      <div className="flex min-h-svh flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-border bg-surface-card px-6">
          <span className="text-sm text-text-secondary">Painel Administrativo</span>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
