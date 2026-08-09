# Plano de Desenvolvimento — Painel Administrativo Web "Minha Nazareno"

**Objetivo deste documento:** guiar o desenvolvimento do painel administrativo web em **React + TypeScript + Vite**, na ordem correta de dependência técnica, uma etapa de cada vez — no mesmo espírito do `plano-de-desenvolvimento-app-igreja.md` já usado no app mobile. Não pule fases: cada fase reaproveita componentes e padrões construídos na fase anterior.

**Documentos de referência (ler antes de começar):**
- `docs/tecnica/requisitos/requisitos-funcionais-painel-admin.md` — requisitos funcionais completos, por módulo, com IDs `RF-AD-xxx`, matriz de RBAC (seção 3) e priorização (seção 9).
- `docs/tecnica/prompt-painel-admin.md` — prompt de geração de UI, com a especificação de Design System adaptado e arquitetura de informação.
- `app/src/constants/colors.ts` e `spacing.ts` — tokens de design a reaproveitar sem alteração de valores.
- `app/src/mocks/*.json` — formato real das entidades de dados a reaproveitar.

---

## Como usar este documento

Para cada fase abaixo:
1. Ler a seção correspondente em `requisitos-funcionais-painel-admin.md` (referenciada pelos IDs `RF-AD-xxx`).
2. Construir usando **apenas** componentes já existentes do Design System (Fase 0) — se faltar um componente, criá-lo em `src/components/` antes de usá-lo, nunca duplicar estilo inline.
3. Consumir dados mockados em JSON através da camada de `services/` (seção "Estratégia de Dados Mockados" abaixo) — nunca importar um `.json` diretamente numa página ou componente.
4. Respeitar o RBAC da fase (seção 3 do documento de requisitos) desde a primeira versão da tela — não adicionar como "depois".
5. Marcar a "Definição de Pronto" antes de considerar a fase concluída.
6. Só avançar para a próxima fase depois que a atual estiver funcional e navegável.

---

## Premissas Técnicas

| Camada | Tecnologia | Observação |
|---|---|---|
| Build tool | **Vite** | Dev server rápido, HMR nativo |
| Framework | **React 18** | Function components + hooks |
| Linguagem | **TypeScript 5** | `strict: true` — mesmo padrão do app mobile |
| Estilo | **Tailwind CSS** | Tokens de cor mapeados 1:1 com `app/src/constants/colors.ts` |
| Componentes base | **shadcn/ui** | Tabelas, dialogs, forms, dropdowns, toasts, sobre Radix UI |
| Roteamento | **React Router v6** | Rotas protegidas por RBAC (`<ProtectedRoute roles={[...]}>`) |
| Estado assíncrono/cache | **TanStack Query** | Cache de chamadas a `services/`, invalidação após mutações |
| Tabelas | **TanStack Table** | Paginação, ordenação, filtro por coluna nas listagens |
| Formulários | **React Hook Form + Zod** | Validação declarativa, mensagens de erro consistentes |
| Gráficos | **Recharts** | Dashboard analítico (Fase 10) |
| Ícones | **lucide-react** | Outline, mesma linguagem visual do app mobile |
| Datas | **date-fns** | Formatação e manipulação (ISO 8601 nos dados, formatado só na UI) |
| Lint/Format | **ESLint + Prettier** | Mesma config de estilo do app mobile, adaptada para web |
| Testes | **Vitest + React Testing Library** | Unitário/componente; Playwright reservado para smoke E2E (Fase 12) |

> **Dados:** nesta fase não existe backend/API real — mesma premissa do app mobile. Toda a persistência é local/mockada (ver "Estratégia de Dados Mockados").
>
> **Autenticação:** login funcional visualmente e com navegação real entre estados (logado/deslogado/RBAC), mas sem verificação real contra servidor — usar mock de sessão em memória/localStorage simulando um JWT, seguindo o mesmo princípio adotado no fluxo de Auth do app mobile (visual e navegável, sem lógica real de backend).

---

## Estrutura de Pastas

```
admin/                              # novo projeto, irmão de app/ na raiz do monorepo
├── src/
│   ├── pages/                      # uma pasta por tela: Page.tsx + (subcomponentes locais)
│   ├── components/                 # componentes reutilizáveis (DataTable, KpiCard, FormDialog, ...)
│   ├── layouts/                    # AppLayout (Topbar + NavDock inferior + <Outlet/>), AuthLayout
│   ├── routes/                     # definição de rotas + ProtectedRoute (RBAC)
│   ├── services/                   # camada de acesso a dados — única que sabe a origem do dado
│   ├── mocks/                      # JSON por entidade — reaproveita formato de app/src/mocks/
│   ├── hooks/                      # useAuth, usePermissions, useAuditLog, ...
│   ├── constants/                  # colors.ts, spacing.ts (idênticos ao app mobile), roles.ts
│   ├── types/                      # tipos TS por entidade (Usuario, Ministerio, Escala, ...)
│   ├── contexts/                   # AuthContext (usuário logado + papéis)
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .eslintrc / eslint.config.js
├── .env.example                    # VITE_API_BASE_URL, etc.
└── package.json
```

### Path aliases (mesmo princípio do app mobile)

```
"@/*"           → src/*
"@components/*" → src/components/*
"@pages/*"      → src/pages/*
"@services/*"   → src/services/*
"@hooks/*"      → src/hooks/*
"@constants/*"  → src/constants/*
"@types/*"      → src/types/*
```

---

## Estratégia de Dados Mockados

Idêntica à adotada no app mobile (ver `plano-de-desenvolvimento-app-igreja.md`), com o mesmo objetivo: quando a API real existir, só o **interior** das funções de `services/` muda.

### Regra de ouro
**Nenhuma página ou componente importa um `.json` diretamente.** Toda página consome os dados através de uma função de serviço (`getUsuarios()`, `getMinisterios()`, `aprovarSolicitacaoGrupo()`), que hoje lê do JSON local e no futuro fará uma chamada HTTP — trocando só o interior da função.

```ts
// services/ministeriosService.ts
import ministeriosMock from '../mocks/ministerios.json';

export async function getMinisterios() {
  return ministeriosMock;
  // AMANHÃ: const response = await api.get('/ministerios'); return response.data;
}

export async function getMinisterioPorId(id: string) {
  const ministerios = await getMinisterios();
  return ministerios.find((m) => m.id === id);
}

export async function aprovarSolicitacaoMinisterio(solicitacaoId: string) {
  // hoje: atualiza estado local/mock em memória (via TanStack Query cache)
  // amanhã: PATCH /solicitacoes-ministerio/:id { status: 'aprovado' }
}
```

### Reaproveitamento de entidades do app mobile

Copiar (não recriar do zero) os mocks já existentes em `app/src/mocks/`, mantendo exatamente os mesmos campos: `usuarios`, `ministerios`, `escalas`, `grupos`, `eventos`, `avisos`, `contribuicoes`, `campanhas`, `devocionais`, `series-estudo`, `pregacoes`, `notificacoes`, `preferencias-notificacao`, `presencas`, `favoritos`, `progresso-estudos`.

### Entidades novas, exclusivas do painel

Criar seguindo a mesma convenção (id único, camelCase PT-BR, datas ISO 8601):

```json
// mocks/admins.json
[
  {
    "id": "adm_001",
    "nome": "Camila Duarte",
    "email": "camila@nazareno.church",
    "papeis": ["secretaria", "editor_conteudo"],
    "ativo": true,
    "criadoEm": "2026-01-10T09:00:00"
  }
]
```

```json
// mocks/solicitacoes-grupo.json
[
  {
    "id": "sol_grp_001",
    "grupoId": "grp_003",
    "usuarioId": "usr_040",
    "status": "pendente",
    "criadoEm": "2026-08-05T14:00:00"
  }
]
```

```json
// mocks/solicitacoes-ministerio.json
[
  {
    "id": "sol_min_001",
    "ministerioId": "min_002",
    "usuarioId": "usr_041",
    "status": "pendente",
    "criadoEm": "2026-08-06T10:30:00"
  }
]
```

```json
// mocks/logs-auditoria.json
[
  {
    "id": "log_001",
    "adminId": "adm_001",
    "acao": "aprovar_solicitacao_grupo",
    "entidade": "solicitacoes-grupo",
    "entidadeId": "sol_grp_001",
    "dataHora": "2026-08-06T11:00:00",
    "detalhe": { "statusAnterior": "pendente", "statusNovo": "aprovado" }
  }
]
```

---

## Fase 0 — Fundação (Setup + Design System em código)

> Sem essa fase, nenhuma tela deve ser iniciada.

- [ ] Criar projeto com `npm create vite@latest admin -- --template react-ts`.
- [ ] Configurar Tailwind CSS + path aliases (Vite + `tsconfig.json`).
- [ ] Instalar e configurar shadcn/ui (tema base).
- [ ] Portar os tokens de cor e espaçamento de `app/src/constants/colors.ts` e `spacing.ts` para `admin/src/constants/` **sem alterar valores** — mapear cada token Tailwind (`bg-primary`, `accent-olive`, `accent-dark`, `accent-gold`, `accent-notification`, `icon-bg`) via `tailwind.config.ts`.
- [ ] Configurar React Router v6 com rotas base (`/login`, `/` protegida).
- [ ] Criar `AppLayout`: Topbar (busca global, avatar, sino) + `<Outlet/>` + `NavDock`.
- [ ] Criar `NavDock` (dock de navegação inferior, flutuante e centralizado — estilo "ilha"): fundo `accent-dark`, um item por módulo de topo (ícone + nome curto), item ativo em `accent-olive`/`accent-gold`; módulos com subtelas abrem um flyout/popover ancorado no item ao clicar/passar o mouse; reduz para ícone-apenas quando não houver largura para todos os rótulos; navegável por teclado (`RNF-AD-004`).
- [ ] Criar `AuthLayout` para a tela de login (sem `NavDock`).
- [ ] Componente `PageHeader` (título de página + ação principal opcional).
- [ ] Componente `DataTable` (TanStack Table): busca, paginação, ordenação por coluna, slot de ações por linha (menu ⋮).
- [ ] Componente `KpiCard` (estilo navy/dourado, reaproveitando o "card de resumo navy" do app mobile).
- [ ] Componente `StatusBadge` (variantes: ativo/inativo, pendente/aprovado/rejeitado, confirmado/aguardando/indisponível).
- [ ] Componente `FormDialog` (modal de criar/editar, com React Hook Form + Zod já integrados).
- [ ] Componente `ConfirmDialog` (ações destrutivas — excluir, rejeitar, desativar).
- [ ] Componente `EmptyState` e `TableSkeleton`/`CardSkeleton` (loading).
- [ ] Configurar TanStack Query (`QueryClientProvider` na raiz).
- [ ] Configurar ESLint + Prettier.

**Definição de Pronto:** todos os componentes acima renderizam numa página de teste interna (`/_dev/components`), usando somente os tokens do tema (nenhuma cor hardcoded).

---

## Fase 1 — Autenticação e RBAC

> Segunda fundação: nada no painel deve existir sem usuário autenticado e sem controle de papel.

1. **Login** (`RF-AD-010`, `RF-AD-011`) — e-mail/senha, "esqueci minha senha" (visual/navegável, sem verificação real de backend).
2. **AuthContext + `useAuth()`** — usuário logado, papéis atribuídos, função `logout()`.
3. **`usePermissions()`** — hook que resolve, a partir dos papéis do usuário, o que ele pode ver/editar (mapeado 1:1 com a matriz da seção 3.1 do documento de requisitos).
4. **`ProtectedRoute`** — bloqueia rota e, quando aplicável, redireciona; itens de menu sem permissão **não aparecem** (`RF-AD-002`).
5. **Meu Perfil** (`RF-AD-1200` a `RF-AD-1202`) — tela simples de dados do admin logado, primeira tela "real" a consumir o padrão de formulário da Fase 0.

**Por que agora:** toda fase seguinte depende de `useAuth`/`usePermissions` para decidir o que renderizar — construir isso depois geraria retrabalho em todas as telas.

**Definição de Pronto:** é possível logar, navegar pelo shell do painel (menu adaptado ao papel), abrir/editar Meu Perfil e deslogar. Trocar o papel mockado do usuário logado (ex.: via seletor de dev) muda visivelmente o menu disponível.

---

## Fase 2 — Usuários & Membros

1. **Lista de usuários** (`RF-AD-200`, `RF-AD-201`)
2. **Detalhe do usuário** (`RF-AD-202`, `RF-AD-203`, `RF-AD-204`)
3. **Papéis e Permissões** (`RF-AD-206`)
4. **Solicitações Pendentes** (`RF-AD-207`, `RF-AD-208`, `RF-AD-209`)

**Por que agora:** é o módulo mais transversal — Ministérios, Grupos e Escalas (fases seguintes) todos referenciam `usuarioId`/`liderId`. Construí-lo cedo permite que os módulos seguintes já resolvam nomes/avatares reais em vez de IDs crus. Também é aqui que o padrão de "aprovar/rejeitar com efeito colateral" (vincular + notificar + auditar, regra `RN-04`) é validado por primeira vez.

**Definição de Pronto:** listagem, busca e filtro funcionam; abrir um usuário mostra grupos/ministérios vinculados; atribuir/remover papel reflete imediatamente no RBAC (Fase 1); aprovar uma solicitação mockada vincula o usuário ao recurso e gera uma entrada de auditoria (mesmo que a tela de auditoria ainda não exista — grava no mock).

---

## Fase 3 — Agenda & Eventos

1. **Lista de eventos** (`RF-AD-300`, `RF-AD-306`)
2. **Criar/editar evento** (`RF-AD-300`, `RF-AD-303`)
3. **Confirmações por evento** (`RF-AD-301`, `RF-AD-302`, `RF-AD-305`)

**Por que agora:** é o módulo de CRUD mais simples (sem RBAC restrito por liderança) — bom para validar de ponta a ponta o padrão `DataTable` + `FormDialog` + `services/` antes de introduzir a complexidade de escopo por líder (Fases 5 e 6).

**Definição de Pronto:** CRUD completo funcional; duplicar evento pré-preenche o formulário; tela de confirmações lista usuários mockados e exporta CSV.

---

## Fase 4 — Avisos

1. **Lista e CRUD de avisos** (`RF-AD-400`, `RF-AD-401`)
2. **Ordenação/destaque** (`RF-AD-402`) e **agendamento de publicação** (`RF-AD-403`)

**Por que agora:** reaproveita 100% do padrão validado na Fase 3, sem novidade estrutural — fase rápida, boa para consolidar o padrão antes dos módulos com RBAC restrito.

**Definição de Pronto:** aviso marcado como "destaque" fica sinalizado visualmente na lista; aviso com data de publicação futura aparece como rascunho.

---

## Fase 5 — Pequenos Grupos

1. **CRUD de grupos** (`RF-AD-600`)
2. **Membros do grupo** (`RF-AD-601`)
3. **Transferência de liderança** (`RF-AD-602`)
4. **Solicitações do grupo** (`RF-AD-603`)
5. **RBAC restrito ao líder** (`RF-AD-604`)

**Por que agora:** primeiro módulo a introduzir **RBAC restrito por recurso** (`liderId`) — um Líder de Pequeno Grupo só vê/edita os grupos que lidera. Estabelecer esse padrão aqui (mais simples que Ministérios, que também tem Escalas) evita retrabalho na Fase 6.

**Definição de Pronto:** logado como Administrador Geral, todos os grupos aparecem; logado como Líder de Grupo (mock), apenas o(s) grupo(s) com `liderId` correspondente aparecem, e ações de edição em outros grupos ficam indisponíveis (não apenas ocultas na UI — a função de serviço também deve rejeitar).

---

## Fase 6 — Servir (Ministérios & Escalas)

1. **CRUD de ministérios** (`RF-AD-500`, `RF-AD-501`, `RF-AD-502`)
2. **CRUD de escalas** (`RF-AD-503`, `RF-AD-504`, `RF-AD-506`)
3. **Notificação de escala** (`RF-AD-505`)
4. **RBAC restrito ao líder de ministério** (`RF-AD-507`)

**Por que agora:** reaproveita diretamente o padrão de RBAC restrito da Fase 5, mas acrescenta uma segunda entidade dependente (Escala depende de Ministério + Usuário) — bom próximo passo de complexidade antes dos módulos financeiros.

**Definição de Pronto:** escala em lote cria múltiplas escalas de uma vez; visão agregada por ministério mostra quem ainda não confirmou; Líder de Ministério só edita escalas/voluntários dos seus próprios ministérios.

---

## Fase 7 — Conteúdos Bíblicos

1. **Devocionais** (`RF-AD-700`, `RF-AD-701`)
2. **Séries de Estudo + capítulos** (`RF-AD-702`, `RF-AD-703`)
3. **Pregações** (`RF-AD-704`, `RF-AD-705`)
4. **Filtros por status/autor** (`RF-AD-706`)

**Por que agora:** módulo de conteúdo "editorial" com mais nuance de formulário (texto longo, upload de áudio/vídeo, bloqueio sequencial de capítulos) — deixar para depois dos módulos operacionais evita retrabalho no editor de texto rico caso o padrão precise ajuste.

**Definição de Pronto:** capítulo de série não pode ser publicado fora de ordem sequencial (regra de bloqueio); pregação com vídeo cadastrado exibe o badge automaticamente, sem campo manual redundante (`RF-AD-705`).

---

## Fase 8 — Dízimos, Ofertas & Campanhas

1. **CRUD de campanhas** (`RF-AD-800`, `RF-AD-802`)
2. **Histórico de contribuições (somente leitura)** (`RF-AD-803`, `RF-AD-804`, `RF-AD-805`)
3. **Validação de imutabilidade financeira** (`RF-AD-801`, `RF-AD-806`, regra `RN-02`)

**Por que agora, e não antes:** é o módulo mais sensível em termos de RBAC (Tesouraria vê valores, outros perfis não) — só faz sentido depois que o RBAC por papel (Fase 1) e por recurso (Fases 5/6) já estão maduros e testados. `valorArrecadado` deve ser somado a partir do mock de `contribuicoes.json`, nunca editável — este é o teste de aceite mais importante da fase.

**Definição de Pronto:** criar/editar campanha não expõe campo de valor arrecadado; histórico filtra por período/tipo/campanha e exporta CSV; usuário sem papel Tesouraria/Admin Geral não visualiza a seção de valores.

---

## Fase 9 — Notificações

1. **Compositor de envio** (`RF-AD-900`, `RF-AD-901`)
2. **Respeito às preferências do usuário** (`RF-AD-902`)
3. **Histórico de envios** (`RF-AD-903`, `RF-AD-904`)

**Por que agora:** depende conceitualmente de que os outros módulos (eventos, avisos, campanhas, escalas) já existam para que o público-alvo e as categorias façam sentido nos mocks de exemplo — mesmo raciocínio usado no app mobile para a fase de Notificações.

**Definição de Pronto:** envio mockado respeita `preferencias-notificacao.json` do usuário-alvo (não "envia" para quem desativou a categoria); histórico mostra status enviado/agendado/falhou.

---

## Fase 10 — Dashboard Analítico

1. **KPIs** (`RF-AD-100`, `RF-AD-106`)
2. **Filtro de período** (`RF-AD-101`)
3. **Gráficos de contribuição e engajamento** (`RF-AD-102`, `RF-AD-103`)
4. **Progresso de campanhas** (`RF-AD-104`)
5. **Solicitações pendentes recentes** (`RF-AD-105`)
6. **Exportação** (`RF-AD-107`)

**Por que só agora:** o Dashboard **consome dados de todos os módulos anteriores** (usuários, eventos, escalas, contribuições, solicitações) — construí-lo antes geraria números fictícios desconectados dos mocks reais das outras fases, exigindo retrabalho.

**Definição de Pronto:** trocar o filtro de período recalcula todos os cards/gráficos; um usuário com papel restrito (ex.: Líder de Ministério) vê apenas os indicadores do seu próprio módulo (`RF-AD-106`).

---

## Fase 11 — Configurações Institucionais e Auditoria

1. **Editor institucional** (`RF-AD-1000`) e **versionamento de Termos/Privacidade** (`RF-AD-1001`)
2. **Log de Auditoria** (`RF-AD-1100`, `RF-AD-1101`, `RF-AD-1102`)

**Por que por último:** o Log de Auditoria só é útil (e só é possível testar de forma realista) depois que todas as fases anteriores já geraram eventos de auditoria mockados (aprovações, edições, mudanças de papel) — construí-lo antes deixaria a tela sempre vazia durante o desenvolvimento.

**Definição de Pronto:** log lista, em ordem cronológica, as ações registradas ao longo de todas as fases anteriores; nenhuma ação de edição/exclusão está disponível na própria tela de auditoria (append-only, `RF-AD-1102`).

---

## Fase 12 — Ajustes Finais e Integração Cruzada

- [ ] Revisar a matriz de RBAC (seção 3.1 dos requisitos) contra o comportamento real de cada tela — nenhum menu/ação deve escapar do papel do usuário logado.
- [ ] Revisar consistência de espaçamento/cor usando os tokens da Fase 0 (nenhum valor hardcoded deve ter escapado).
- [ ] Passar por toda listagem/formulário confirmando estados de loading, vazio e erro (`RNF-AD-009`).
- [ ] Testar responsividade em breakpoint de tablet (`RNF-AD-003`).
- [ ] Escrever smoke tests E2E (Playwright) dos fluxos críticos: login → aprovar solicitação → criar evento → criar escala → consultar histórico de contribuições → logout.
- [ ] Revisar a matriz de rastreabilidade (seção 8 dos requisitos) confirmando que todo conteúdo do app mobile tem uma tela administrativa correspondente.

---

## Backlog — fora deste plano por enquanto

Itens com requisito ainda não totalmente fechado (`P3` na priorização dos requisitos), não devem ser desenvolvidos nesta rodada:

- Multi-campus / multi-igreja (`RF-AD-1002`, mencionado como extensão futura).
- Categorias de notificação configuráveis dinamicamente sem alteração de código.
- Integração real com backend/API e com gateway de pagamento (dependem de decisões fora do escopo deste plano — ver `requisitos-funcionais-painel-admin.md`, seção 1.2).

Quando esses itens forem detalhados, este plano deve ser atualizado com uma nova fase correspondente.
