# Documento de Requisitos Funcionais — Painel Administrativo Web "Minha Nazareno"

**Sistema:** Painel Administrativo Web (back-office)
**Sistema relacionado:** App Minha Nazareno (mobile, iOS/Android) — ver `requisitos-funcionais-app-igreja.md`
**Versão:** 1.0
**Data:** 2026-08-09
**Status:** Especificação inicial — base para desenvolvimento do front-end e, posteriormente, do backend/API
**Convenção de IDs:** requisitos deste documento usam o prefixo **RF-AD-xxx** (Requisito Funcional — Administrativo) e **RNF-AD-xxx** (Requisito Não Funcional — Administrativo), para não colidir com os IDs `RF-xxx`/`RNF-xxx` já usados no documento do app mobile. Quando um requisito administrativo é o "lado de gestão" de um requisito do app mobile, a referência cruzada é indicada explicitamente (ex.: *gerencia RF-104*).

---

## Índice

1. [Introdução](#1-introdução)
2. [Descrição Geral do Sistema](#2-descrição-geral-do-sistema)
3. [Perfis de Acesso e Permissões (RBAC)](#3-perfis-de-acesso-e-permissões-rbac)
4. [Arquitetura de Informação](#4-arquitetura-de-informação)
5. [Requisitos Funcionais por Módulo](#5-requisitos-funcionais-por-módulo)
6. [Regras de Negócio Transversais](#6-regras-de-negócio-transversais)
7. [Requisitos Não Funcionais](#7-requisitos-não-funcionais)
8. [Matriz de Rastreabilidade (Painel ↔ App Mobile)](#8-matriz-de-rastreabilidade-painel--app-mobile)
9. [Priorização e Faseamento](#9-priorização-e-faseamento)
10. [Glossário](#10-glossário)
11. [Histórico de Revisão](#11-histórico-de-revisão)

---

## 1. Introdução

### 1.1 Objetivo do documento

Especificar, de forma completa e rastreável, os requisitos funcionais e não funcionais do **Painel Administrativo Web** do sistema "Minha Nazareno" — a ferramenta usada pela equipe da igreja (secretaria, pastores, líderes de grupo, líderes de ministério, tesouraria) para alimentar de conteúdo o app mobile, gerenciar usuários e permissões, controlar processos internos (aprovações, escalas, campanhas) e acompanhar indicadores de engajamento e financeiros.

Este documento serve como insumo direto para:
- Geração/implementação do front-end do painel (ver `prompt-painel-admin.md`, que traduz este documento em um prompt de geração de UI).
- Especificação futura do backend/API que substituirá a camada de dados mockados.
- Definição de testes de aceitação por módulo.

### 1.2 Escopo

**Está no escopo:** todo o CRUD e fluxos de gestão necessários para operar o conteúdo e os processos do app mobile já especificado — eventos, avisos, pequenos grupos, ministérios/escalas, conteúdo bíblico (devocionais, séries, pregações), campanhas e histórico de contribuições, notificações, usuários/papéis, configurações institucionais e visão analítica.

**Está fora do escopo deste documento** (decisões futuras, não detalhadas aqui):
- Especificação do backend/API real (contratos de endpoint, banco de dados) — este documento descreve comportamento funcional, não implementação de persistência.
- Integração com gateway de pagamento Pix (o painel **consome** o resultado das transações; não gera nem processa cobranças).
- Configurações multi-campus/multi-igreja (mencionado como extensão futura em RF-AD-901, não detalhado).

### 1.3 Documentos de referência

| Documento | Relação com este documento |
|---|---|
| `requisitos-funcionais-app-igreja.md` | Fonte de verdade do que o app mobile exibe ao membro — todo conteúdo gerido pelo painel alimenta este app. |
| `plano-de-desenvolvimento-app-igreja.md` | Fases de construção do app mobile, cuja "Fase 0" (Design System) é reaproveitada aqui. |
| `TECNICO.md` | Stack e padrões técnicos do app mobile — o painel replica o padrão de camada de serviço/mocks. |
| `prompt-painel-admin.md` | Prompt de geração de UI derivado destes requisitos. |
| `app/src/mocks/*.json` | Formato real das entidades de dados referenciadas nos requisitos abaixo. |

### 1.4 Convenções deste documento

- Cada requisito tem: **descrição**, **critério de aceite** (quando aplicável) e **prioridade** (P0–P3, ver seção 9).
- Nomes de campo de dados seguem `camelCase` em português, idênticos aos já usados em `app/src/mocks/`, para permitir que painel e app mobile compartilhem a mesma API no futuro.
- "Ator" identifica qual perfil de acesso executa o requisito (ver seção 3).

---

## 2. Descrição Geral do Sistema

### 2.1 Propósito

O Painel Administrativo é o **back-office** do ecossistema Minha Nazareno: nada aparece no app do membro sem ter sido criado, aprovado ou configurado por alguém através deste painel. Ele concentra:
1. **Gestão de conteúdo** (o que o membro vê: eventos, avisos, devocionais, séries, pregações, campanhas).
2. **Gestão de pessoas e processos** (usuários, papéis, aprovações de grupo/ministério, escalas de serviço).
3. **Visão analítica** (engajamento, financeiro, operacional).
4. **Governança** (permissões, auditoria, conteúdo institucional/LGPD).

### 2.2 Usuários do sistema (perfis administrativos)

> Não confundir com os perfis do app mobile (membro/visitante). Estes são os perfis de quem **usa o painel**.

| Perfil | Descrição | Principais necessidades |
|---|---|---|
| **Administrador Geral** | Acesso irrestrito; único perfil que gerencia outros administradores e permissões | Visão completa, configuração de papéis, auditoria |
| **Secretaria/Comunicação** | Rotina operacional de conteúdo | Eventos, avisos, notificações, conteúdo institucional |
| **Tesouraria/Financeiro** | Responsável por prestação de contas | Campanhas, histórico de contribuições, relatórios/exportação |
| **Líder de Ministério** | Responsável por um ou mais ministérios ("Servir") | Voluntários e escalas apenas dos ministérios que lidera |
| **Líder de Pequeno Grupo** | Responsável por uma ou mais células | Membros e solicitações apenas dos grupos que lidera |
| **Editor de Conteúdo** | Produz conteúdo bíblico | Devocionais, séries de estudo, pregações |

### 2.3 Premissas e restrições

- O painel **não compartilha sessão/autenticação** com o app mobile do membro — login e controle de acesso são independentes (RNF-AD-001).
- Nesta fase, os dados são mockados em JSON, seguindo a mesma estratégia adotada no app mobile (services/ como única camada que sabe a origem do dado) — ver seção 6.6.
- O painel é **desktop-first**, com suporte funcional a tablet; não há requisito de versão mobile do painel administrativo nesta fase.

---

## 3. Perfis de Acesso e Permissões (RBAC)

### 3.1 Matriz de permissões por módulo

`RW` = leitura e escrita · `R` = somente leitura · `R*` = leitura restrita ao próprio recurso liderado · `—` = sem acesso

| Módulo | Admin Geral | Secretaria | Tesouraria | Líder de Ministério | Líder de Grupo | Editor de Conteúdo |
|---|---|---|---|---|---|---|
| Dashboard analítico | RW | R | R (financeiro) | R* (seu módulo) | R* (seu módulo) | — |
| Usuários & Membros | RW | R | — | R* | R* | — |
| Papéis e Permissões | RW | — | — | — | — | — |
| Agenda & Eventos | RW | RW | — | — | — | — |
| Avisos | RW | RW | — | — | — | — |
| Ministérios & Escalas | RW | R | — | RW* | — | — |
| Pequenos Grupos | RW | R | — | — | RW* | — |
| Conteúdo Bíblico | RW | R | — | — | — | RW |
| Campanhas | RW | R | RW | — | — | — |
| Histórico de Contribuições | RW | — | R (exportar) | — | — | — |
| Notificações | RW | RW | — | — | — | — |
| Configurações Institucionais | RW | R | — | — | — | — |
| Log de Auditoria | R | — | — | — | — | — |

`*` = escopo restrito apenas aos recursos (ministério/grupo) em que o usuário é o líder cadastrado (`liderId`).

### 3.2 Requisitos de RBAC

- **RF-AD-001** — O sistema deve autenticar cada usuário administrativo e associá-lo a exatamente um ou mais papéis definidos na matriz da seção 3.1. *(P0)*
- **RF-AD-002** — O menu de navegação e as ações disponíveis em cada tela devem se adaptar dinamicamente ao(s) papel(is) do usuário logado — um item sem permissão não deve aparecer no menu (não apenas ficar desabilitado). *(P0)*
- **RF-AD-003** — Um usuário com papel "Líder de Ministério" ou "Líder de Grupo" só deve visualizar/editar os registros dos ministérios/grupos em que conste como `liderId`. *(P0)*
- **RF-AD-004** — Somente o Administrador Geral pode criar novos usuários administrativos, atribuir papéis e revogar acessos. *(P0)*
- **RF-AD-005** — Toda alteração de papel/permissão de um usuário administrativo deve gerar um registro no Log de Auditoria (RF-AD-701). *(P1)*

---

## 4. Arquitetura de Informação

### 4.1 Mapa de navegação (dock inferior)

A navegação principal do painel **não é uma sidebar lateral** — é um **dock inferior flutuante e centralizado** ("ilha"), fixo na parte inferior da viewport, contendo um item por módulo de topo (ícone + nome curto da tela). O item correspondente à rota ativa é destacado visualmente. Módulos com subtelas (indicados abaixo por `├──`/`└──`) abrem um flyout/popover ancorado no próprio item do dock ao clicar ou passar o mouse — não existe árvore expandida permanente como em menu lateral.

```
📊 Visão Geral (Dashboard)
👥 Usuários & Membros
   ├── Lista de usuários/membros
   ├── Papéis e Permissões
   └── Solicitações Pendentes (Grupos + Ministérios)
🗓️ Agenda & Eventos
   ├── Lista de eventos
   └── Confirmações por evento
📢 Avisos
🙌 Servir (Ministérios)
   ├── Ministérios
   ├── Voluntários
   └── Escalas de Serviço
👨‍👩‍👧 Pequenos Grupos
   ├── Grupos
   ├── Membros por grupo
   └── Solicitações de participação
📖 Conteúdos Bíblicos
   ├── Devocionais
   ├── Séries de Estudo
   └── Pregações
💰 Dízimos, Ofertas & Campanhas
   ├── Campanhas
   └── Histórico de Contribuições
🔔 Notificações
⚙️ Configurações
   ├── Institucional (Sobre, Termos, Privacidade)
   ├── Papéis de Acesso
   └── Log de Auditoria
👤 Meu Perfil
```

### 4.2 Tela de login

- **RF-AD-010** — Tela de login própria do painel (e-mail/senha), independente do fluxo de autenticação do app mobile. *(P0)*
- **RF-AD-011** — Fluxo de "esqueci minha senha" via e-mail. *(P0)*
- **RF-AD-012** — Bloqueio temporário de conta após N tentativas de login inválidas consecutivas. *(P1)*
- **RF-AD-013** — Encerramento automático de sessão por inatividade (timeout configurável). *(P2)*

---

## 5. Requisitos Funcionais por Módulo

### 5.1 Dashboard Analítico

**Ator principal:** Administrador Geral, Secretaria, Tesouraria (dados financeiros), Líderes (visão restrita ao seu módulo).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-100 | Exibir cards de indicadores-chave (KPI): total de membros ativos, novos cadastros no período, total arrecadado no período (dízimos + ofertas + campanhas), nº de eventos futuros, nº de ministérios com vagas abertas, taxa de confirmação de escalas. | P0 |
| RF-AD-101 | Permitir filtrar todo o dashboard por período (7 dias / 30 dias / trimestre / ano / intervalo customizado). | P0 |
| RF-AD-102 | Exibir gráfico de série temporal de contribuições (dízimo/oferta/campanha) ao longo do período selecionado. | P1 |
| RF-AD-103 | Exibir gráfico de engajamento por módulo (confirmações de evento, inscrições em grupo, novas solicitações de voluntariado) por período. | P1 |
| RF-AD-104 | Exibir progresso das campanhas ativas (arrecadado vs. meta) em formato de barra, reaproveitando os dados de `campanhas.json`. | P1 |
| RF-AD-105 | Exibir lista de "solicitações pendentes recentes" (grupo + ministério) com ação rápida de aprovar/rejeitar sem sair do dashboard. | P1 |
| RF-AD-106 | Restringir os dados exibidos conforme o papel do usuário logado (ex.: Tesouraria vê financeiro completo; Líder de Ministério vê apenas indicadores dos seus ministérios). | P0 |
| RF-AD-107 | Permitir exportar os indicadores do período selecionado em CSV/PDF. | P2 |

### 5.2 Usuários & Membros

**Ator principal:** Administrador Geral (RW); Secretaria (R); Líderes (R\*, escopo restrito).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-200 | Listar usuários com nome, e-mail, telefone, papel(s), data de cadastro, status (ativo/inativo). | P0 |
| RF-AD-201 | Buscar usuários por nome/e-mail/telefone e filtrar por papel e status. | P0 |
| RF-AD-202 | Exibir tela de detalhe do usuário: dados pessoais, papéis atribuídos, grupos vinculados, ministérios vinculados, histórico de contribuições (somente leitura, visível conforme permissão do visualizador). | P0 |
| RF-AD-203 | Editar dados cadastrais de um usuário (nome, e-mail, telefone, data de nascimento). | P1 |
| RF-AD-204 | Desativar/reativar a conta de um usuário, sem excluir seu histórico (soft-delete). | P1 |
| RF-AD-205 | Excluir permanentemente um usuário e seus dados pessoais, respeitando obrigações legais de retenção de dados financeiros/fiscais (RNF-AD-006). | P2 |
| RF-AD-206 | Tela de "Papéis e Permissões": listar os papéis disponíveis (seção 3.1) e permitir ao Administrador Geral atribuir/remover papéis de um usuário. | P0 |
| RF-AD-207 | Tela unificada de "Solicitações Pendentes": listar pedidos de participação em Pequenos Grupos (gerencia RF-033 do app mobile) e pedidos de inscrição em Ministérios (gerencia RF-104 do app mobile), com ação de aprovar/rejeitar e campo opcional de motivo de rejeição. | P0 |
| RF-AD-208 | Ao aprovar uma solicitação de grupo/ministério, o sistema deve automaticamente vincular o usuário ao recurso (`voluntarioIds`/lista de membros) e disparar notificação ao solicitante. | P0 |
| RF-AD-209 | Registrar log de quem aprovou/rejeitou cada solicitação e quando (auditoria). | P1 |

### 5.3 Agenda & Eventos

**Ator principal:** Secretaria/Comunicação (RW), Administrador Geral (RW).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-300 | CRUD completo de eventos: `titulo`, `categoria` (culto/jovens/especial/grupos), `dataHora`, `local`, `descricao`, `imagemUrl`, `vagasLimite` (opcional). | P0 |
| RF-AD-301 | Exibir contagem de `confirmados` calculada automaticamente a partir das confirmações de presença — campo não editável manualmente. | P0 |
| RF-AD-302 | Impedir novas confirmações no app mobile quando `confirmados` atingir `vagasLimite`, refletindo o estado no painel (indicador "esgotado"). | P1 |
| RF-AD-303 | Duplicar um evento existente (para recorrências, ex.: culto semanal), pré-preenchendo os campos e exigindo apenas ajuste de data. | P1 |
| RF-AD-304 | Excluir ou arquivar um evento passado sem quebrar o histórico de "Meus Eventos Confirmados" dos usuários que confirmaram presença. | P1 |
| RF-AD-305 | Tela de "Confirmações por evento": listar todos os usuários que confirmaram presença em um evento específico, com exportação em CSV. | P1 |
| RF-AD-306 | Filtrar/buscar eventos por categoria, período e status (futuro/passado). | P0 |

### 5.4 Avisos

**Ator principal:** Secretaria/Comunicação (RW).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-400 | CRUD de avisos: `titulo`, `categoria` (Campanhas/Institucional/Urgente), `imagemUrl`, `descricao`, CTA opcional (texto + link/ação), data de publicação, data de expiração (opcional). | P1 |
| RF-AD-401 | Campo booleano de "destaque" que controla se o aviso aparece como card maior no topo da listagem do app mobile. | P1 |
| RF-AD-402 | Ordenar/priorizar manualmente a exibição dos avisos ativos (drag-and-drop ou campo de ordem). | P2 |
| RF-AD-403 | Programar publicação futura de um aviso (fica como rascunho até a data definida). | P2 |

### 5.5 Servir — Ministérios & Escalas

**Ator principal:** Administrador Geral (RW); Líder de Ministério (RW restrito aos seus ministérios).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-500 | CRUD de ministérios: `nome`, `categoria`, `categoriaLabel`, `descricao`, `imagemUrl`, `liderId` (seleção entre usuários com papel compatível), `diasAtuacao`, `oQueVaiFazer` (lista de itens), `aceitaNovosVoluntarios` (toggle). | P0 |
| RF-AD-501 | Listar voluntários de um ministério (`voluntarioIds` resolvido para dados do usuário), com ação de remover voluntário. | P0 |
| RF-AD-502 | Promover um voluntário a líder de um ministério (atualiza `liderId` e o papel do usuário). | P2 |
| RF-AD-503 | CRUD de escalas de serviço: `ministerioId`, `usuarioId`, `dataHora`, `funcao` (ex.: "Vocal", "Câmera 2"), `status` (aguardando confirmação / confirmado / indisponível). | P0 |
| RF-AD-504 | Visão agregada de escalas por ministério e por período (próximas/anteriores), com indicação visual de quem ainda não respondeu. | P0 |
| RF-AD-505 | Ao criar uma escala, disparar notificação ao voluntário pedindo confirmação (gerencia RF-107 do app mobile, lado inverso). | P1 |
| RF-AD-506 | Permitir escala em lote: selecionar múltiplos voluntários e datas para gerar várias escalas de uma vez (ex.: escala do mês inteiro do Ministério de Louvor). | P2 |
| RF-AD-507 | Restringir a edição de escalas e voluntários de um ministério ao(s) usuário(s) com papel "Líder de Ministério" cujo `liderId` corresponda ao ministério, além do Administrador Geral. | P0 |

### 5.6 Pequenos Grupos

**Ator principal:** Administrador Geral (RW); Líder de Grupo (RW restrito aos seus grupos).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-600 | CRUD de grupos: `nome`, `liderId`, `local`, `horario`, `bairro`, `faixaEtaria`, `imagemUrl`, `descricao`, `aceitaNovosMembros` (toggle). | P0 |
| RF-AD-601 | Listar membros de um grupo, com ação de remover membro. | P0 |
| RF-AD-602 | Transferir a liderança de um grupo para outro membro (atualiza `liderId`). | P2 |
| RF-AD-603 | Tela de solicitações de participação pendentes daquele grupo específico, com aprovar/rejeitar e motivo opcional. | P0 |
| RF-AD-604 | Restringir a edição de um grupo e seus membros ao usuário com papel "Líder de Pequeno Grupo" cujo `liderId` corresponda ao grupo, além do Administrador Geral. | P0 |

### 5.7 Conteúdos Bíblicos

**Ator principal:** Editor de Conteúdo (RW), Administrador Geral (RW).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-700 | CRUD de devocionais: `titulo`, versículo-base, `texto`, áudio complementar (upload ou link, opcional), data de publicação. | P1 |
| RF-AD-701 | Definir qual devocional é o "Devocional de Hoje" exibido em destaque no app mobile (campo de data de publicação combinado com a data atual, ou seleção manual de destaque). | P1 |
| RF-AD-702 | CRUD de séries de estudo: `nome`, `imagemUrl`, `descricao`, status (rascunho/ativa/concluída). | P1 |
| RF-AD-703 | Gestão dos capítulos de uma série: ordem, `titulo`, `conteudo`, status (rascunho/publicado) — capítulos publicados fora de ordem não devem ficar acessíveis no app antes dos anteriores (regra de bloqueio sequencial). | P1 |
| RF-AD-704 | CRUD de pregações: `titulo`, `pregadorId` (seleção entre usuários com papel "pregador"), `data`, passagem-base, `tags`, corpo do texto com suporte a citações bíblicas destacadas, vídeo opcional (URL). | P1 |
| RF-AD-705 | Quando uma pregação tiver vídeo cadastrado, o app mobile deve exibir automaticamente o badge "Vídeo" — não deve existir um campo manual redundante para isso (a presença do campo vídeo é a única fonte de verdade). | P1 |
| RF-AD-706 | Filtrar devocionais/séries/pregações por status de publicação (rascunho/publicado) e por autor/pregador. | P2 |

### 5.8 Dízimos, Ofertas & Campanhas

**Ator principal:** Tesouraria (RW em campanhas, R em histórico), Administrador Geral (RW).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-800 | CRUD de campanhas: `nome`, `descricao`, `imagemUrl`, `valorMeta`, `dataEncerramento`, `textoMotivacional`, `valoresSugeridos` (lista), `ativa` (toggle). | P0 |
| RF-AD-801 | O campo `valorArrecadado` de uma campanha deve ser **calculado automaticamente** a partir da soma das contribuições associadas — não deve existir edição manual desse valor em nenhuma tela. | P0 |
| RF-AD-802 | Encerrar automaticamente uma campanha ao atingir `dataEncerramento`, sem excluir o histórico de contribuições já vinculado a ela. | P1 |
| RF-AD-803 | Listagem somente leitura do histórico de contribuições: tipo (dízimo/oferta/campanha/missões), valor, método, data, status da transação, doador (visível apenas conforme permissão — ver RF-AD-901). | P0 |
| RF-AD-804 | Filtrar histórico de contribuições por período, tipo e campanha. | P0 |
| RF-AD-805 | Exportar histórico de contribuições em CSV/PDF para prestação de contas. | P1 |
| RF-AD-806 | Nenhuma tela do painel deve permitir criar, editar ou excluir manualmente um valor de contribuição já registrado — apenas visualização e exportação, preservando a integridade do dado financeiro (rastreabilidade/auditoria). | P0 |

### 5.9 Notificações

**Ator principal:** Secretaria/Comunicação (RW), Administrador Geral (RW).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-900 | Compositor de envio: `titulo`, `mensagem`, `categoria` (Eventos/Avisos/Dízimos/Grupos/Estudos/Ao Vivo — mesmas categorias do app mobile), público-alvo (todos / por papel / por grupo / por ministério), canal (push e/ou e-mail). | P1 |
| RF-AD-901 | Permitir agendar o envio para uma data/hora futura, ou enviar imediatamente. | P1 |
| RF-AD-902 | Respeitar as preferências de notificação de cada usuário (categoria/canal) definidas no app mobile (RF-073) — o painel não deve enviar a um usuário que desativou aquela categoria/canal. | P0 |
| RF-AD-903 | Histórico de envios com status (enviado/agendado/falhou) e taxa de abertura/entrega quando disponível pelo provedor. | P2 |
| RF-AD-904 | Reenviar ou cancelar um envio agendado que ainda não foi disparado. | P2 |

### 5.10 Configurações Institucionais

**Ator principal:** Administrador Geral (RW), Secretaria (R).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-1000 | Editor de conteúdo institucional (rich text) para as telas "Sobre o App", "Termos de Uso" e "Política de Privacidade" exibidas no app mobile (Perfil). | P1 |
| RF-AD-1001 | Manter histórico de versões do Termos de Uso e Política de Privacidade, com data de vigência de cada versão (requisito de LGPD/compliance). | P2 |
| RF-AD-1002 | Configurar os canais/categorias disponíveis nas preferências de notificação do app mobile (RF-073), permitindo adicionar novas categorias sem alteração de código. | P3 |

### 5.11 Log de Auditoria

**Ator principal:** Administrador Geral (R).

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-1100 | Registrar automaticamente toda operação de criação, edição, exclusão e mudança de permissão realizada no painel: quem fez, o quê, quando, e o valor anterior/novo do dado alterado. | P1 |
| RF-AD-1101 | Tela de consulta do log de auditoria, filtrável por usuário administrativo, módulo, tipo de ação e período. | P1 |
| RF-AD-1102 | O log de auditoria não deve ser editável ou excluível por nenhum perfil, inclusive Administrador Geral (append-only). | P0 |

### 5.12 Meu Perfil (do administrador logado)

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AD-1200 | Visualizar/editar dados do próprio usuário administrativo (nome, e-mail, foto, senha). | P1 |
| RF-AD-1201 | Habilitar autenticação de dois fatores (2FA) para a própria conta. | P2 |
| RF-AD-1202 | Visualizar os próprios papéis/permissões atribuídos (somente leitura). | P2 |

---

## 6. Regras de Negócio Transversais

- **RN-01** — Um usuário pode acumular mais de um papel administrativo simultaneamente (ex.: Secretaria + Editor de Conteúdo); as permissões efetivas são a **união** dos papéis atribuídos.
- **RN-02** — Nenhum valor financeiro (`valorArrecadado`, valores de `contribuicoes`) pode ser editado manualmente em nenhuma tela do painel — é sempre derivado de transações confirmadas.
- **RN-03** — Toda exclusão de registro com histórico associado (evento com confirmações, grupo com membros, campanha com contribuições) deve ser tratada como **arquivamento** (soft-delete), nunca exclusão física, para preservar integridade referencial e histórico do usuário final no app mobile.
- **RN-04** — Aprovações de solicitação (grupo/ministério) devem, ao serem confirmadas, disparar automaticamente: (1) vínculo do usuário ao recurso; (2) notificação ao usuário; (3) registro de auditoria — as três ações são atômicas (todas ou nenhuma).
- **RN-05** — Campos de imagem (`imagemUrl`) devem aceitar upload de arquivo ou URL externa, com validação de formato (JPG/PNG/WebP) e tamanho máximo.
- **RN-06** — Todas as datas são armazenadas e trafegadas em formato ISO 8601, nunca como texto pré-formatado — a formatação de exibição é responsabilidade da camada de apresentação (mesma regra já adotada no app mobile).
- **RN-07** — Um usuário com papel "Líder de Ministério" ou "Líder de Grupo" que também seja voluntário/membro em outro recurso deve visualizar aquele outro recurso apenas em modo leitura, exceto se também tiver papel correspondente sobre ele.

### 6.6 Estratégia de dados (mockup → API real)

Assim como no app mobile, o painel administrativo, nesta fase, não possui backend real. Todos os dados são mockados em JSON e acessados por uma camada de `services/`:

```
src/
├── mocks/       # mesmo formato de app/src/mocks/ — reaproveitar entidades existentes
├── services/    # getUsuarios(), getMinisterios(), aprovarSolicitacao(), ... — hoje leem JSON, no futuro fazem fetch
└── pages/       # consomem apenas services/, nunca mocks/ diretamente
```

Entidades reaproveitadas do app mobile (mesmo formato, mesmos nomes de campo): `usuarios`, `ministerios`, `escalas`, `grupos`, `eventos`, `avisos`, `contribuicoes`, `campanhas`, `devocionais`, `series-estudo`, `pregacoes`, `notificacoes`, `preferencias-notificacao`, `presencas`, `favoritos`, `progresso-estudos`.

Entidades novas, exclusivas do painel administrativo: `admins` (usuários do painel + papéis), `solicitacoesGrupo`, `solicitacoesMinisterio`, `logsAuditoria`, `envioNotificacoes`.

---

## 7. Requisitos Não Funcionais

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RNF-AD-001 | Isolamento de autenticação | O painel deve ter fluxo de login e gestão de sessão totalmente independentes do app mobile — nenhum token/sessão é compartilhado entre os dois sistemas. | P0 |
| RNF-AD-002 | Controle de acesso | Toda rota e toda ação de escrita deve validar o papel do usuário logado antes de ser executada (aplicado tanto na UI quanto — no futuro — na API). | P0 |
| RNF-AD-003 | Responsividade | Interface otimizada para desktop (uso principal); funcional em tablet (≥ 768px); não é requisito suportar smartphones nesta fase. O dock de navegação inferior deve permanecer centralizado em qualquer largura, reduzindo para ícone-apenas (sem rótulo) quando não houver espaço para todos os itens com nome visível. | P1 |
| RNF-AD-004 | Acessibilidade | Contraste adequado (reaproveitando os tokens já validados no Design System), navegação por teclado em tabelas/formulários e no dock (incluindo abertura do flyout de subtelas via teclado), labels associadas a todos os campos. | P1 |
| RNF-AD-005 | Desempenho | Listagens com paginação no backend (ou client-side com virtualização) para suportar crescimento da base de membros sem degradação perceptível. | P2 |
| RNF-AD-006 | LGPD e retenção de dados | Exclusão de dados pessoais deve respeitar prazos legais de retenção de dados fiscais/financeiros; toda tela com dado pessoal/financeiro deve indicar visualmente a sensibilidade e respeitar o RBAC da seção 3.1. | P0 |
| RNF-AD-007 | Auditabilidade | Toda ação de escrita relevante deve ser rastreável (ver RF-AD-1100), com log append-only. | P1 |
| RNF-AD-008 | Consistência de dados | Os nomes de campo/entidade usados no painel devem ser idênticos aos já usados em `app/src/mocks/`, garantindo que painel e app mobile possam futuramente compartilhar a mesma API sem retrabalho de mapeamento. | P0 |
| RNF-AD-009 | Disponibilidade | O painel deve sinalizar de forma clara falhas de carregamento de dados (estado de erro em toda listagem/formulário), nunca falhar silenciosamente. | P1 |
| RNF-AD-010 | Internacionalização | Interface e conteúdo em português (pt-BR) nesta fase; não há requisito de multilíngue. | — |
| RNF-AD-011 | Segurança de upload | Arquivos enviados (imagens, áudio) devem ser validados por tipo MIME e tamanho antes do envio ao armazenamento. | P1 |
| RNF-AD-012 | Consistência visual | O painel deve reaproveitar 100% dos tokens de cor/tipografia/espaçamento já definidos no Design System do app mobile (`app/src/constants/colors.ts`, `spacing.ts`), adaptados ao contexto de dashboard (ver `prompt-painel-admin.md`, seção 4). | P0 |

---

## 8. Matriz de Rastreabilidade (Painel ↔ App Mobile)

| Módulo do Painel | Requisitos administrados (RF-AD) | Requisito(s) correspondente(s) no App Mobile |
|---|---|---|
| Usuários & Solicitações | RF-AD-207, RF-AD-208 | RF-033 (solicitação de grupo), RF-104 (solicitação de ministério) |
| Agenda & Eventos | RF-AD-300 a RF-AD-306 | RF-020 a RF-024 |
| Avisos | RF-AD-400 a RF-AD-403 | RF-070, RF-071 |
| Ministérios & Escalas | RF-AD-500 a RF-AD-507 | RF-100 a RF-108 |
| Pequenos Grupos | RF-AD-600 a RF-AD-604 | RF-030 a RF-033 |
| Conteúdos Bíblicos | RF-AD-700 a RF-AD-706 | RF-050 a RF-054 |
| Campanhas & Contribuições | RF-AD-800 a RF-AD-806 | RF-040 a RF-046 |
| Notificações | RF-AD-900 a RF-AD-904 | RF-072, RF-073 |
| Configurações Institucionais | RF-AD-1000 a RF-AD-1002 | RF-090 a RF-094 (seção "Sobre" do Perfil) |

> Esta matriz garante que nenhum conteúdo exibido ao membro no app mobile fique "órfão" — sem uma tela administrativa correspondente que o gerencie.

---

## 9. Priorização e Faseamento

| Prioridade | Critério | Módulos incluídos |
|---|---|---|
| **P0 — Essencial** | Sem isso o painel não opera com segurança e integridade mínimas | Login/RBAC (5.2, 3.2), Dashboard básico (5.1), Usuários & Solicitações (5.2), Agenda & Eventos (5.3), Ministérios & Escalas — núcleo (5.5), Pequenos Grupos — núcleo (5.6), Campanhas — núcleo (5.8) |
| **P1 — Alta** | Necessário para operação completa do conteúdo do app | Avisos (5.4), Conteúdos Bíblicos (5.7), Histórico de Contribuições completo (5.8), Notificações (5.9), Configurações Institucionais (5.10), Log de Auditoria (5.11) |
| **P2 — Média** | Melhoria de eficiência operacional, não bloqueante | Exportações, escala em lote, 2FA, transferência de liderança, versionamento de Termos |
| **P3 — Futura** | Sem requisitos totalmente fechados ainda | Multi-campus/multi-igreja (RF-AD-1002 relacionado), categorias de notificação configuráveis dinamicamente |

### 9.1 Sequência recomendada de desenvolvimento

1. Fundação: autenticação do painel + RBAC (seção 3) + layout base.
2. Usuários & Membros + Solicitações Pendentes (é o módulo mais transversal — outros módulos dependem de `usuarios`/`liderId`).
3. Agenda & Eventos + Avisos (módulos de conteúdo simples, validam o padrão de CRUD).
4. Ministérios & Escalas + Pequenos Grupos (introduzem RBAC restrito por liderança).
5. Campanhas & Histórico de Contribuições (dado sensível, exige RBAC financeiro já maduro).
6. Conteúdos Bíblicos + Notificações.
7. Dashboard analítico completo (depende de dados de todos os módulos anteriores existirem).
8. Configurações Institucionais + Log de Auditoria + refinamentos P2/P3.

---

## 10. Glossário

| Termo | Definição |
|---|---|
| **RBAC** | Role-Based Access Control — controle de acesso baseado em papéis/perfis. |
| **Soft-delete** | Exclusão lógica: o registro é marcado como inativo/arquivado, mas não removido do banco. |
| **Append-only** | Estrutura de dados que só permite inserção, nunca edição ou remoção de registros existentes (usada no log de auditoria). |
| **Escala (de serviço)** | Atribuição de um voluntário a uma data/horário/função dentro de um ministério. |
| **Campanha** | Arrecadação com meta financeira e prazo definidos (ex.: Campanha do Agasalho). |
| **Liderança (liderId)** | Campo de referência (chave estrangeira) que aponta o usuário responsável por um grupo ou ministério. |

---

## 11. Histórico de Revisão

| Versão | Data | Alteração |
|---|---|---|
| 1.0 | 2026-08-09 | Criação do documento — especificação completa dos requisitos funcionais e não funcionais do Painel Administrativo Web, com matriz de RBAC e rastreabilidade ao app mobile. |
