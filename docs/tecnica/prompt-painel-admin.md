# Prompt — Painel Administrativo Web "Minha Nazareno"

> Prompt pronto para colar em uma ferramenta de geração de front-end (v0, Lovable, Bolt, Claude Code, Cursor etc.). Gerado com base no app mobile já existente (`app/`), no Design System em código (`src/constants/colors.ts`, `spacing.ts`) e no documento de requisitos funcionais (`docs/tecnica/requisitos/requisitos-funcionais-app-igreja.md`).

---

## PROMPT

Quero que você gere o **front-end de um painel administrativo web (dashboard)** para o sistema **"Minha Nazareno"** — o back-office por onde a equipe da igreja (secretaria, pastores, líderes de grupo, líderes de ministério) alimenta de conteúdo e gerencia tudo que aparece no aplicativo móvel dos membros/visitantes. O app mobile (React Native/Expo) já existe e está com as telas do usuário final prontas; este painel é o lado **administrativo**, consumido em navegador desktop (uso principal) com adaptação responsiva para tablet.

### 1. Contexto do produto

"Minha Nazareno" é o app de uma igreja, com 5 áreas principais no lado do membro: **Início, Servir (ministérios), Conteúdos (estudos bíblicos), Dízimos, Perfil** — além de Agenda/Eventos, Pequenos Grupos, Avisos e Notificações. Tudo que o membro vê nessas áreas precisa ser **criado, editado e monitorado por alguém** — esse alguém usa o painel que você vai gerar.

Personas do painel (não confundir com as do app mobile):
- **Administrador geral** — acesso total, gerencia usuários/permissões e configurações institucionais.
- **Secretaria/Comunicação** — cadastra eventos, avisos, campanhas, conteúdo bíblico, envia notificações.
- **Tesouraria/Financeiro** — visualiza e exporta dízimos/ofertas/campanhas (sem poder de exclusão de histórico financeiro).
- **Líder de Pequeno Grupo** — gerencia só o(s) grupo(s) que lidera (membros, aprovações de solicitação).
- **Líder de Ministério** — gerencia só o(s) ministério(s) que lidera (voluntários, escalas de serviço).

### 2. Stack técnica

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** + **shadcn/ui** para os componentes de base (tabelas, dialogs, forms, dropdowns, toasts)
- **React Router** para rotas
- **TanStack Table** para listagens com paginação/filtro/ordenação
- **TanStack Query** para cache/estado de dados assíncronos
- **Recharts** para os gráficos da visão analítica
- **React Hook Form + Zod** para formulários e validação
- Ícones **outline** (lucide-react) — mesma linguagem visual do app mobile (que usa Feather/Ionicons outline)

### 3. Estratégia de dados (mesmo padrão do app mobile — não pule esta parte)

O backend/API real **ainda não existe** — assim como no app mobile, os dados devem ser **mockados em JSON** e acessados por uma camada de `services/`, nunca importados direto nas telas:

```
src/
├── mocks/          # JSON por entidade, reaproveitando o MESMO formato e nomes de campo
│                   # já usados em app/src/mocks/ (camelCase, PT-BR, ids tipo "usr_010", "min_002")
├── services/       # funções async (getUsuarios, getMinisterios, ...) — hoje leem o JSON, no futuro fazem fetch
└── pages/          # só chamam services/, nunca mocks/ diretamente
```

Reaproveite as entidades já existentes no app mobile (não invente um novo formato): `usuarios`, `ministerios`, `escalas`, `grupos`, `eventos`, `avisos`, `contribuicoes`, `campanhas`, `devocionais`, `series-estudo`, `pregacoes`, `notificacoes`, `preferencias-notificacao`. Adicione as entidades novas que só existem no lado admin (ex: `solicitacoesGrupo`, `solicitacoesMinisterio`, `admins`, `logsAuditoria`) seguindo a mesma convenção.

### 4. Design System (reaproveitar do app mobile, adaptado para web)

Use exatamente esta paleta (tokens já validados no app, em `app/src/constants/colors.ts`):

```
bg-primary        #FBF8F4   fundo geral (off-white/creme quente)
surface-card       #FFFFFF   fundo de cards/painéis
text-primary       #111111   títulos e texto principal
text-secondary     #626773   subtítulos, descrições
accent-olive       #444512   cor de ação principal (botões primários, itens ativos, item ativo do dock)
accent-dark        #061120   navy — usado em cards de destaque/resumo e no dock de navegação
accent-gold        #E3BD76   destaque sobre fundo navy
accent-notification #9B2C2C  badge de urgência/erro
icon-bg            #F8EDDE   fundo de ícones circulares
border             #E0D8CC
divider            #EFEBE4
```

Categorias de evento (badges): culto `#EDEDDF`/`#2D3202`, jovens `#F9E9D7`/`#B84D01`, grupos `#E5EAF2`/`#36639C`, especial `#EAE6EE`/`#5D4D8B`.

Tipografia: sans-serif (Inter), pesos regular/600/700/800 — hierarquia título de página > título de seção > título de card > corpo.

**Adaptação para admin (o que muda em relação ao app mobile):**
- Navegação principal em um **dock inferior flutuante e centralizado** ("ilha") — não em sidebar lateral: uma barra arredondada, fixa na parte inferior da viewport, centrada horizontalmente, sobreposta ao conteúdo (com sombra/leve blur no fundo), fundo `accent-dark` (navy), contendo um item por módulo de topo do menu (seção 5) com **ícone outline + nome curto da tela** empilhados verticalmente. Item ativo com indicador/realce em `accent-gold` ou `accent-olive`. Módulos com subtelas abrem um **flyout/popover acima do próprio item do dock** ao clicar/passar o mouse, listando as subtelas — não existe árvore expandida como em sidebar.
- Topbar (mais enxuta, já que a navegação principal não está mais nela) com busca global, seletor de igreja/unidade (se multi-campus no futuro), avatar do admin logado, sino de notificações internas.
- Tabelas densas com paginação, filtros por coluna, ações em menu de contexto (⋮) — algo que não existe no mobile mas é o padrão de um admin dashboard.
- Cards de KPI no estilo navy/dourado (`accent-dark` + `accent-gold`) para a visão analítica, reaproveitando o "card de resumo navy" já usado no app (Dízimos, Perfil).
- Estados vazios, de carregamento (skeleton) e de erro em toda listagem e formulário.
- Conteúdo de página com `padding-bottom` suficiente para nunca ficar coberto pelo dock flutuante.

### 5. Arquitetura de informação do painel (navegação inferior — dock)

```
📊 Visão Geral (Dashboard analítico)
👥 Usuários & Membros
   ├── Lista de membros/usuários
   ├── Papéis e permissões (RBAC)
   └── Solicitações pendentes (grupo/ministério)
🗓️ Agenda & Eventos
   ├── Lista de eventos (CRUD)
   └── Confirmações/presenças por evento
📢 Avisos
🙌 Servir (Ministérios)
   ├── Ministérios (CRUD)
   ├── Voluntários por ministério
   └── Escalas de serviço (agenda + confirmação)
👨‍👩‍👧 Pequenos Grupos
   ├── Grupos (CRUD)
   ├── Membros por grupo
   └── Solicitações de participação
📖 Conteúdos (Estudos Bíblicos)
   ├── Devocionais
   ├── Séries de Estudo (+ capítulos)
   └── Pregações (texto/vídeo)
💰 Dízimos, Ofertas & Campanhas
   ├── Campanhas (CRUD + progresso de meta)
   └── Histórico/relatório de contribuições (leitura + exportação)
🔔 Notificações
   ├── Central de envio (push/e-mail por categoria)
   └── Histórico de envios
⚙️ Configurações
   ├── Institucional (Sobre o App, Termos, Política de Privacidade)
   ├── Papéis de acesso
   └── Log de auditoria
👤 Meu Perfil (do admin logado)
```

### 6. Especificação por módulo

#### 6.1 Visão Geral (Dashboard analítico)
- KPIs no topo (cards navy/gold): total de membros ativos, novos cadastros no mês, total arrecadado no mês (dízimos+ofertas+campanhas), eventos futuros, ministérios com vagas abertas, taxa de confirmação de escalas.
- Gráfico de linha: contribuições ao longo dos últimos 6/12 meses.
- Gráfico de barras: engajamento por módulo (confirmações de evento, inscrições em grupo, novos voluntários) por mês.
- Gráfico de progresso das campanhas ativas (arrecadado vs. meta, reaproveitando `valorArrecadado`/`valorMeta` de `campanhas.json`).
- Lista "últimas solicitações pendentes" (grupo + ministério) com ação rápida de aprovar/rejeitar direto do dashboard.
- Filtro de período (7 dias / 30 dias / trimestre / ano) afetando todos os gráficos da página.

#### 6.2 Usuários & Membros
- Tabela: nome, e-mail, telefone, papel (`membro`/`voluntario`/`lider`/`pregador`/`admin`), data de cadastro, status (ativo/inativo), grupos/ministérios vinculados.
- Busca por nome/e-mail, filtro por papel e status.
- Tela de detalhe/edição: dados pessoais, papel, grupos, ministérios, histórico de contribuições (somente leitura, sem valores sensíveis expostos sem necessidade), botão de desativar conta.
- Gestão de papéis/permissões: matriz simples de o que cada papel pode ver/editar (RBAC), editável só pelo Administrador geral.
- Solicitações pendentes: lista unificada de pedidos de entrada em Pequenos Grupos e Ministérios, com aprovar/rejeitar (isso é o lado admin dos RF-033 e RF-104 do app mobile).

#### 6.3 Agenda & Eventos
- CRUD completo de eventos: título, categoria (culto/jovens/especial/grupos — mesmas categorias e cores do app), data/hora, local, descrição, imagem, limite de vagas (opcional), campo de confirmados (calculado).
- Tela de confirmações: lista de quem confirmou presença em cada evento, com exportação (CSV).
- Duplicar evento (para recorrências como culto semanal).

#### 6.4 Avisos
- CRUD de avisos: título, categoria (Campanhas/Institucional/Urgente), imagem, descrição, CTA opcional, data de publicação/expiração, destaque (booleano — controla o card maior no app).

#### 6.5 Servir (Ministérios)
- CRUD de ministérios: nome, categoria, descrição, imagem, líder responsável (select de usuários com papel `lider`), dias de atuação, "o que vai fazer" (lista), aceita novos voluntários (toggle).
- Lista de voluntários por ministério, com ação de remover/promover a líder.
- Escalas: calendário/lista de escalas por ministério e por pessoa, criação de nova escala (ministério, voluntário, data/hora, função — ex: "Vocal", "Câmera 2"), status (aguardando confirmação/confirmado/indisponível), visão agregada de quem ainda não respondeu.

#### 6.6 Pequenos Grupos
- CRUD de grupos: nome, líder, local, horário, bairro, faixa etária, imagem, descrição, aceita novos membros (toggle).
- Lista de membros do grupo, remover membro, transferir liderança.
- Solicitações de participação pendentes daquele grupo, aprovar/rejeitar.

#### 6.7 Conteúdos (Estudos Bíblicos)
- Devocionais: CRUD com título, versículo-base, texto, áudio (upload/link opcional), data de publicação.
- Séries de Estudo: CRUD da série (nome, imagem, descrição) + gestão dos capítulos (ordem, título, conteúdo, status ativo/rascunho).
- Pregações: CRUD com título, pregador (select de usuários com papel `pregador`), data, passagem-base, tags, corpo do texto com citações destacáveis, vídeo opcional (se presente, ativa o badge "Vídeo" no app).

#### 6.8 Dízimos, Ofertas & Campanhas
- Campanhas: CRUD com nome, descrição, imagem, meta, valor arrecadado (calculado a partir das contribuições, não editável manualmente), data de encerramento, valores sugeridos, texto motivacional, status ativa/encerrada.
- Histórico de contribuições: tabela somente leitura (tipo, valor, método, data, status, doador — visível conforme permissão), com filtros por período/tipo/campanha e exportação CSV/PDF. **Nenhuma ação de edição de valor** — dado financeiro é auditável, não editável manualmente pelo painel.

#### 6.9 Notificações
- Compositor de envio: título, mensagem, categoria (mesmas do app: Eventos/Avisos/Dízimos/Grupos/Estudos/Ao Vivo), público-alvo (todos / por papel / por grupo / por ministério), canal (push/e-mail), agendar ou enviar agora.
- Histórico de envios com status de entrega (enviado/agendado/falhou).

#### 6.10 Configurações
- Editor de conteúdo institucional: Sobre o App, Termos de Uso, Política de Privacidade (rich text).
- Log de auditoria: quem alterou o quê e quando (essencial para prestação de contas, principalmente em dados financeiros e institucionais).

### 7. Requisitos não funcionais

- **Responsivo:** otimizado para desktop (uso principal); em telas menores o dock inferior mantém-se centralizado, reduzindo para ícone-apenas (sem o nome da tela) quando não houver largura para todos os itens com rótulo; funcional em tablet.
- **Acessibilidade:** contraste adequado (reaproveitar tokens já validados), navegação por teclado em tabelas e formulários, labels em todos os inputs.
- **Autenticação separada da do app mobile** — login próprio do painel, com controle de sessão e RBAC por papel (ver 6.2). Nunca reaproveitar a mesma sessão/token do app do membro.
- **LGPD:** qualquer tela que exponha dados pessoais/financeiros deve indicar isso visualmente e respeitar o RBAC — ex: Tesouraria vê valores, Líder de Grupo não.
- **Consistência de dados:** todos os nomes de campo em JSON devem espelhar exatamente os já usados em `app/src/mocks/` — isso é o que permite, no futuro, apontar o painel e o app para a mesma API sem retrabalho.

### 8. Entregáveis esperados

- Estrutura de pastas: `src/{pages,components,layouts,services,mocks,hooks,constants,types}`.
- Um `theme`/tokens central em `src/constants/colors.ts` idêntico ao do app mobile (copie os valores da seção 4) — nenhuma cor hardcoded fora dele.
- Layout base com Topbar + `NavDock` (dock de navegação inferior, flutuante e centralizado) + `<Outlet />` de rotas.
- Componentes reutilizáveis mínimos: `DataTable` (com busca/filtro/paginação), `KpiCard`, `StatusBadge`, `FormDialog` (criar/editar em modal), `ConfirmDialog` (ações destrutivas), `EmptyState`, `PageHeader`, `NavDock` (ilha inferior com ícone + nome por módulo, item ativo destacado, flyout para subtelas).
- Todas as páginas do menu (seção 5) navegáveis, com dados mockados plausíveis (reaproveite os mocks reais do app quando possível, ex: os 5 ministérios de `ministerios.json`, as 3 campanhas de `campanhas.json`).
- Estados de loading (skeleton) e vazio em toda listagem.

### 9. Critérios de aceite

- Login → Dashboard → cada módulo do menu → CRUD funcional (mesmo que só com estado local/mock) → logout, sem rota quebrada.
- Nenhuma cor ou espaçamento fora dos tokens definidos.
- RBAC visível: ao menos 2 papéis (Administrador geral e Líder de Grupo, por exemplo) mostrando menus/ações diferentes, para validar que a estrutura de permissões está de fato implementada e não é só decorativa.
