# Painel Administrativo — Minha Nazareno

Back-office web usado pela equipe da igreja (secretaria, pastores, líderes de
grupo/ministério, tesouraria) para alimentar de conteúdo o app mobile
**Minha Nazareno**, gerenciar usuários/permissões e acompanhar indicadores.

Ver a especificação completa em
[`docs/tecnica/requisitos/requisitos-funcionais-painel-admin.md`](../docs/tecnica/requisitos/requisitos-funcionais-painel-admin.md)
e o prompt de geração de UI em
[`docs/tecnica/prompt-painel-admin.md`](../docs/tecnica/prompt-painel-admin.md).

## Stack

| Camada            | Tecnologia                                                          |
| ----------------- | ------------------------------------------------------------------- |
| Framework         | React 19 + TypeScript (`strict: true`)                              |
| Build             | Vite 8                                                              |
| Estilo            | Tailwind CSS v4 (tokens em `src/index.css` via `@theme`)            |
| Componentes base  | Padrão shadcn/ui (`cva` + `@radix-ui/react-slot`)                   |
| Rotas             | React Router 7                                                      |
| Dados assíncronos | TanStack Query                                                      |
| Tabelas           | TanStack Table                                                      |
| Gráficos          | Recharts                                                            |
| Formulários       | React Hook Form + Zod                                               |
| Ícones            | lucide-react (outline, mesma linguagem visual do app mobile)        |
| HTTP              | axios (`src/services/api.ts`, ainda não usado — ver dados mockados) |

## Estratégia de dados

Igual ao app mobile: **não existe backend ainda**. Toda entidade é lida de
`src/mocks/*.json` através de uma função em `src/services/`, nunca importada
direto nas páginas. Os nomes de campo em `camelCase` devem espelhar
exatamente os já usados em `app/src/mocks/`, para permitir que painel e app
compartilhem a mesma API no futuro.

```
src/
├── components/   # componentes de UI reutilizáveis (components/ui = base shadcn)
├── layouts/       # AppLayout (Sidebar + Topbar + <Outlet />)
├── pages/         # uma página por rota — só chamam services/, nunca mocks/
├── services/      # funções async (getUsuarios, getEventos, ...)
├── mocks/         # JSON por entidade
├── hooks/         # hooks compartilhados
├── contexts/       # contextos React (ex.: sessão/RBAC do admin logado)
├── constants/     # colors.ts, spacing.ts — espelham o app mobile
├── types/         # tipos compartilhados (ex.: papéis de acesso)
└── lib/           # utilitários (cn, queryClient)
```

## Design System

Os tokens de cor/espaçamento vivem em `src/index.css` (bloco `@theme`,
consumido pelo Tailwind como classes utilitárias — `bg-bg-primary`,
`text-accent-olive` etc.) e são espelhados em `src/constants/colors.ts` e
`src/constants/spacing.ts` para uso em TS/TSX puro (ex.: séries do Recharts).
**Nunca declare uma cor solta fora desses dois lugares** — e mantenha-os
sincronizados com `app/src/constants/` sempre que o Design System do app
mobile mudar.

## Segurança

- **Sessão própria e independente** do app mobile do membro (RNF-AD-001) —
  nunca reaproveitar token/sessão entre os dois sistemas.
- `src/services/api.ts` usa `withCredentials: true` para operar com cookie
  de sessão `httpOnly`/`Secure` definido pelo backend, em vez de token em
  `localStorage`/`sessionStorage` — evita roubo de sessão via XSS.
- Variáveis de ambiente ficam em `.env.local` (nunca commitado — ver
  `.env.example`). Como toda `VITE_*` é embutida no bundle público, **nunca**
  coloque segredos nelas.
- `index.html` já inclui uma baseline de `Content-Security-Policy` via meta
  tag; ao publicar em produção, prefira reforçá-la (ou substituí-la) por um
  header HTTP configurado na plataforma de hospedagem.
- `tsconfig` com `strict: true` e `noUncheckedIndexedAccess` habilitados.
- `npm audit` deve ser rodado periodicamente; nenhuma vulnerabilidade
  conhecida nas dependências no momento da configuração deste projeto.

## Scripts

```bash
npm run dev          # ambiente de desenvolvimento (Vite)
npm run build         # type-check (tsc -b) + build de produção
npm run preview       # serve o build de produção localmente
npm run lint          # ESLint (flat config)
npm run type-check    # apenas type-check (tsc -b)
npm run format        # Prettier — aplica formatação
npm run format:check  # Prettier — só verifica, não altera arquivos
```

## Primeiros passos

```bash
cp .env.example .env.local   # ajuste se/quando houver API real
npm install
npm run dev
```
