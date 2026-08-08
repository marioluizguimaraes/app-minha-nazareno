# Documento de Requisitos Funcionais — App Minha Nazareno

**Nome do app:** Minha Nazareno
**Versão:** 2.2
**Base de referência:** Protótipo da tela "Início" (Home) + telas geradas ao longo do projeto
**Status:** Atualizado com todas as telas e decisões tomadas até o momento, incluindo a substituição da aba "Conectar" por "Servir" (Ministérios); organizado por tela para facilitar consulta

---

## 1. Visão Geral do Produto

**Minha Nazareno** é o aplicativo móvel (iOS/Android) para membros e visitantes da igreja, com o objetivo de centralizar comunicação, agenda de eventos, conteúdo bíblico, transmissões ao vivo, contribuição financeira (dízimos, ofertas e campanhas) e conexão entre membros (pequenos grupos/células).

> **Nota de nomenclatura:** a identidade visual (logo) usada como referência ao longo deste documento traz o texto "IGREJA NAZASUL". O nome oficial do app é **"Minha Nazareno"**. Vale confirmar com a liderança/design se a logo deve ser atualizada para refletir "Nazareno", ou se app e igreja mantêm nomes propositalmente distintos.

### 1.1 Objetivos do produto
- Aumentar o engajamento dos membros com a rotina da igreja (cultos, eventos, estudos).
- Facilitar a contribuição financeira de forma digital e segura (com foco em Pix).
- Fortalecer a comunicação de avisos e campanhas.
- Conectar membros a pequenos grupos/células (podendo participar de mais de um) e a ministérios de serviço, com controle de escalação.
- Oferecer acesso a conteúdo bíblico (devocionais, séries de estudo e pregações) e a transmissões ao vivo quando ativas.

### 1.2 Personas
| Persona | Descrição | Necessidades principais |
|---|---|---|
| Membro ativo | Frequenta cultos e grupos regularmente | Agenda, avisos, dízimos, grupo(s) |
| Novo convertido / visitante | Está conhecendo a igreja | Estudos bíblicos, eventos, ministérios para "Servir" |
| Líder de pequeno grupo | Coordena uma célula | Gestão do grupo, lista de membros |
| Administrador/Secretaria | Gerencia conteúdo do app | Painel de avisos, eventos, campanhas |

---

## 2. Arquitetura de Informação

### 2.1 Navegação principal (Bottom Tab Bar)
5 abas fixas: **Início · Servir · Conteúdos · Dízimos · Perfil**

> **Atualização (v2.2):** a aba antes chamada "Conectar" foi substituída pela aba **"Servir"**, dedicada aos ministérios da igreja — onde a pessoa vê os ministérios existentes, se inscreve para servir, e (uma vez inscrita) acessa sua escalação de serviço. Ver seção 4.11.

### 2.2 Mapa de telas — status atual

```
Autenticação / Onboarding
├── Login ✅
├── Cadastro — Etapa 1: Dados ✅
├── Verificação de Telefone — Etapa 2: Contato (OTP) ✅
├── Ativação de Biometria — Etapa 3: Segurança ✅
└── Boas-vindas pós-cadastro ✅

Início (Home) ✅
├── Central de Notificações (ícone de sino) ✅
│   └── Preferências de Notificação ✅
├── Agenda / Listagem de Eventos ✅
│   └── Detalhe do Evento ✅
├── Listagem de Avisos ✅
│   └── Detalhe do Aviso ✅
├── Pequenos Grupos ✅
│   ├── Listagem de Pequenos Grupos ✅
│   ├── Detalhe do Grupo (visitante) ✅
│   └── Detalhe do Grupo (membro) ✅
├── Dízimos e Ofertas ✅ (ver fluxo completo abaixo)
├── Estudos Bíblicos ✅ (ver abas abaixo)
└── Ao Vivo — sem tela dedicada; atalho condicional (RF-060/061)

Servir (aba) — antes chamada "Conectar"
├── Listagem de Ministérios ✅ (novo)
│   └── Detalhe do Ministério ✅ (novo) — inscrição ("Quero Servir") ou, se já voluntário, acesso à Escalação
├── Minha Escalação ✅ (novo) — agenda de serviço da pessoa em todos os ministérios que participa
└── Pequenos Grupos — passa a ser acessado apenas pelo atalho da Home (RF-004), já que a aba dedicada a isso deixou de existir

Backlog (sem aba-lar definido, já que a aba "Conectar" não existe mais nesta forma):
├── Pedido de Oração — backlog (RF-080)
└── Fale com a Liderança — backlog (RF-081)

Conteúdos / Estudos Bíblicos (aba)
├── Aba Devocionais (listagem) ✅
│   └── Detalhe do Devocional ✅
├── Aba Séries de Estudo (listagem) ✅
│   └── Detalhe da Série de Estudo (capítulos) ✅
├── Aba Pregações (listagem) ✅
│   └── Detalhe da Pregação — versão texto ✅ / versão com vídeo ✅
└── Aba Favoritos ✅

Dízimos (aba) — fluxo completo ✅
├── Dízimos e Ofertas (seleção de tipo + valor)
├── Selecionar Campanha (quando tipo = Campanha)
├── Valor da Contribuição (contexto Campanha)
├── Pagamento via Pix (genérico e contexto Campanha)
├── Confirmação de Pagamento + Comprovante
└── Histórico de Contribuições

Perfil (aba) ✅
├── Dados pessoais
├── Meus Pequenos Grupos (pode ter mais de um)
├── Meus Eventos Confirmados
├── Comprovantes de Dízimo → Histórico de Contribuições
├── Configurações → Notificações / Privacidade / Sobre o app
└── Sair (logout)
```

---

## 3. Design System

> Estes tokens devem ser reaproveitados em 100% das telas para manter consistência visual.

### 3.1 Cores
| Token | Uso | Referência visual |
|---|---|---|
| `bg-primary` | Fundo geral do app | Off-white/creme quente (#FAF7F2 aprox.) |
| `surface-card` | Fundo de cards | Branco (#FFFFFF) |
| `text-primary` | Títulos, textos principais | Preto/cinza-escuro quase preto |
| `text-secondary` | Subtítulos, descrições | Cinza médio |
| `accent-dark` | Cards de destaque/resumo (navy) | Azul-marinho escuro, texto branco + detalhes dourados |
| `accent-gold` | Destaques sobre fundo navy | Dourado/âmbar |
| `accent-olive` | Cor de ação/destaque principal | Verde-oliva/musgo escuro (botões, badges, itens ativos) |
| `accent-notification` | Badge de notificação/urgência | Vermelho/bordô |
| `icon-bg` | Fundo dos ícones circulares | Bege claro |

### 3.2 Tipografia
- Fonte sem serifa, peso variando entre regular e bold/extrabold para títulos.
- Hierarquia: título de tela (maior, bold) > títulos de seção (médio, bold) > títulos de card (médio-pequeno, bold) > corpo de texto (regular, cinza).

### 3.3 Identidade de marca (Logo)
A igreja é a **Nazasul** — cruz branca estilizada com chama/pomba em degradê laranja sobre fundo navy. Por ser predominantemente branca, só tem contraste adequado sobre superfícies escuras.

- **Selo de marca:** ícone da logo (sem wordmark) em badge quadrado navy, cantos arredondados, ~32x32px.
- **Posição padrão:** faixa fina fixa no topo de toda tela interna, abaixo da status bar e acima do header funcional, alinhada à esquerda.
- **Wordmark completo** ("IGREJA NAZASUL"): reservado para Splash Screen e telas de Login/Cadastro, junto a um elemento decorativo orgânico (blob) em laranja/dourado translúcido, evocando o motivo de "chama" da marca sem repetir o ícone literal.

### 3.4 Componentes recorrentes
- **Card elevado de formulário:** fundo branco, cantos grandes (~24px), sombra suave, inputs sem borda dura (fundo cinza muito claro) com ícone circular bege à esquerda — padrão usado em Login/Cadastro.
- **Indicador de progresso em etapas:** 3 segmentos horizontais arredondados com legenda abaixo (usado no fluxo de Cadastro: Dados → Contato → Segurança).
- **Card de resumo navy:** fundo azul-marinho, label dourado pequeno + valor/informação principal em branco — usado em contextos financeiros e de destaque (Dízimos, Perfil/Grupos).
- **Badge de data de evento:** quadrado navy ou verde-oliva, número do dia grande em branco + mês abreviado.
- **Segmented control (pill dividida):** usado para alternar entre dois estados dentro da mesma tela (ex: "Próximos" / "Já realizados").
- **Abas internas com underline:** usadas dentro de uma mesma tela-aba para organizar sub-seções de conteúdo (ex: Estudos Bíblicos: Devocionais / Séries / Pregações / Favoritos) — diferente das pills, usam sublinhado grosso em vez de fundo preenchido.
- **Bottom Tab Bar:** 5 itens fixos, ícone + label, item ativo em verde-oliva escuro.

---

## 4. Especificação de Requisitos por Tela

> Cada tela lista seu objetivo, de onde é acessada, para onde navega, e os requisitos funcionais (IDs mantidos para rastreabilidade com versões anteriores do documento).

### 4.1 Autenticação e Onboarding

#### Tela: Login
**Acesso:** ponto de entrada do app (usuário deslogado) · **Navega para:** Cadastro, Home (após login)
- RF-011 — Autenticação via e-mail/senha ou login social (Google/Apple).
- RF-012 — Fluxo de "esqueci minha senha" via e-mail/SMS.
- Usa wordmark completo da marca + elemento decorativo (blob laranja) no topo.

#### Tela: Cadastro — Etapa 1 "Dados"
**Acesso:** link "Cadastre-se" no Login · **Navega para:** Verificação de Telefone
- RF-010 — Cadastro com nome, e-mail, telefone e senha.
- Indicador de progresso (3 etapas: Dados / Contato / Segurança), etapa 1 ativa.
- Card elevado agrupando todos os campos; checkbox de aceite de Termos de Uso e Política de Privacidade.

#### Tela: Verificação de Telefone — Etapa 2 "Contato"
**Acesso:** após submeter Cadastro · **Navega para:** Ativação de Biometria
- RF-013a — Envio de código OTP via SMS/WhatsApp; 6 caixas de dígito; contagem regressiva para reenvio; opção "Alterar número".
- Indicador de progresso com etapa 1 concluída (check) e etapa 2 ativa.

#### Tela: Ativação de Biometria — Etapa 3 "Segurança"
**Acesso:** após verificar telefone · **Navega para:** Boas-vindas pós-cadastro
- RF-013b — Oferta opcional de login via Face ID/Touch ID, com toggle e opção "Pular por agora".
- Indicador de progresso com as 3 etapas preenchidas, etapa 3 ativa.

#### Tela: Boas-vindas pós-cadastro
**Acesso:** conclusão do cadastro · **Navega para:** Início (Home)
- Tela de celebração (sem header/progresso), ícone de check grande, CTA para ativar notificações, botão "Ir para o Início".

#### Requisitos transversais do módulo
- RF-013 — Onboarding (telas de apresentação, opcional, antes do cadastro) — **não gerado ainda, backlog**.
- RF-014 — Splash Screen com logo da igreja — **não gerado ainda, backlog**.

---

### 4.2 Início (Home)

#### Tela: Início
**Acesso:** tela inicial pós-login · **Navega para:** Notificações, Agenda, Pequenos Grupos, Dízimos, Estudos Bíblicos, Ao Vivo (condicional), Detalhe de Evento, Detalhe de Aviso
- RF-001 — Saudação personalizada "Olá, [Nome]!".
- RF-002 — Ícone de notificações com contador de não lidas → Central de Notificações.
- RF-003 — Carrossel "Palavra do Dia" com múltiplos slides.
- RF-004 — Grade de 5 acessos rápidos: Agenda, Pequenos Grupos, Dízimos e Ofertas, Estudos Bíblicos, Ao Vivo.
- RF-005 — Lista horizontal de Próximos Eventos + link "Ver todos" → Agenda.
- RF-006 — Lista de Avisos + link "Ver todos" → Listagem de Avisos.
- RF-007 — Bottom Tab Bar fixa.

---

### 4.3 Agenda / Eventos

#### Tela: Agenda (Listagem de Eventos)
**Acesso:** atalho na Home ou "Ver todos" de Próximos Eventos · **Navega para:** Detalhe do Evento
- RF-020 — Listagem de eventos futuros, com filtro por categoria (Culto, Jovens, Especial, Grupos).
- RF-020a — Seletor de período: Semana / Mês / Bimestre / Semestre / Ano, com navegação por setas e indicação textual do intervalo.
- RF-020b — Ícone de calendário no header abre seletor de data completo para saltar para qualquer dia.
- RF-020c — Faixa de dias da semana com indicador (dot) nos dias com evento marcado.

#### Tela: Detalhe do Evento
**Acesso:** toque em um card da Agenda ou dos Próximos Eventos da Home · **Navega para:** confirmação de presença (ação inline, sem tela própria)
- RF-021 — Imagem, título, data/hora, local, descrição completa, contagem de confirmados, mini-mapa de localização, botão "Confirmar Presença".
- RF-022 — Suporte a inscrição com limite de vagas, quando aplicável.
- RF-023 — Notificação push de lembrete antes do evento (se confirmado).

#### Tela: Meus Eventos Confirmados
**Acesso:** atalho "Meus Eventos Confirmados" no Perfil · **Navega para:** Detalhe do Evento (a partir de cada item, quando aplicável)
- RF-024 — Lista de eventos com presença confirmada (RSVP), com segmented control "Próximos" / "Já realizados"; opção de cancelar confirmação de eventos futuros; card de CTA para "Ver Agenda" ao final da lista.

---

### 4.4 Pequenos Grupos (Células)

#### Tela: Listagem de Pequenos Grupos
**Acesso:** atalho na Home ou aba Conectar · **Navega para:** Detalhe do Grupo (visitante)
- RF-030 — Grupos disponíveis, com busca e filtros por bairro, dia da semana e faixa etária; card de destaque "Ainda não tem um grupo? Fale com a liderança".

#### Tela: Detalhe do Grupo (visitante / não-membro)
**Acesso:** toque em um grupo na Listagem · **Navega para:** solicitação de participação (ação inline)
- RF-031 — Líder, local, horário, foto/imagem do grupo, descrição, badge "Aceita novos membros", botão "Quero Participar".
- RF-033 — Envio de solicitação de participação ao líder (com aprovação); aviso "Sua solicitação será enviada ao líder para aprovação".

#### Tela: Detalhe do Grupo (membro já vinculado)
**Acesso:** cards "Meus Grupos" no Perfil · **Navega para:** contato com líder (ação inline), saída do grupo
- RF-031 (variante membro) — Mesmas informações da versão visitante, acrescidas de: seção "Líder do grupo" com botão "Falar com o líder", grid de avatares de membros, botão "Sair do Grupo".

#### Requisito transversal do módulo
- RF-032 — Um membro pode estar vinculado a **mais de um** pequeno grupo simultaneamente; todos devem aparecer no Perfil (ver seção 4.9).

---

### 4.5 Dízimos e Ofertas

#### Tela: Dízimos e Ofertas (seleção)
**Acesso:** aba Dízimos ou atalho na Home · **Navega para:** Selecionar Campanha (se tipo = Campanha) ou direto para Pagamento via Pix (se Dízimo/Oferta)
- RF-040 — Seleção do tipo de contribuição: Dízimo, Oferta, Campanha ou Missões (grid 2x2 selecionável).
- RF-041 — Definição de valor (campo livre + chips de valor rápido).
- RF-046 — Toggle de contribuição recorrente mensal.
- Card de resumo navy com total contribuído no ano + link para Histórico.

#### Tela: Selecionar Campanha
**Acesso:** ao escolher tipo "Campanha" na tela anterior · **Navega para:** Valor da Contribuição (contexto Campanha)
- RF-040a — Lista de campanhas ativas (nome, descrição, imagem, prazo, barra de progresso com valor arrecadado vs. meta); toque no card avança o fluxo.

#### Tela: Valor da Contribuição (contexto Campanha)
**Acesso:** após selecionar uma campanha · **Navega para:** Pagamento via Pix (contexto Campanha)
- RF-041 (variante campanha) — Card de contexto navy mostrando a campanha escolhida (com barra de progresso), campo de valor + chips de valor rápido adaptados à campanha, texto motivacional.

#### Tela: Pagamento via Pix
**Acesso:** após "Continuar" na definição de valor (Dízimo/Oferta **ou** Campanha) · **Navega para:** Confirmação de Pagamento
- RF-042 — Geração de código Pix com QR Code e código copiável, válido por **10 minutos** (contagem regressiva com barra de progresso visual).
- Card de resumo navy contextual: mostra "Dízimo"/"Oferta" **ou** nome da campanha + imagem, conforme a origem do fluxo.
- Instruções numeradas de uso do Pix; botão "Cancelar".

#### Tela: Confirmação de Pagamento + Comprovante
**Acesso:** após confirmação do pagamento Pix (webhook/polling) · **Navega para:** Início ou Histórico de Contribuições
- RF-043 — Resumo de confirmação (tipo, valor, método).
- RF-044 — Comprovante com tipo de contribuição, valor, data, método, código da transação, selo "Comprovante Oficial"; ações "Compartilhar" e "Baixar PDF"; botão "Voltar para o Início" e link "Ver histórico de contribuições".

#### Tela: Histórico de Contribuições
**Acesso:** link "Ver histórico completo" (tela de Dízimos) ou "Comprovantes de Dízimo" (Perfil) · **Navega para:** Detalhe do comprovante (ação inline, por item)
- RF-045 — Listagem de contribuições anteriores, agrupada por mês, com card de resumo navy (total no ano / total no mês), filtro por período, ícone e status por transação.

---

### 4.6 Estudos Bíblicos (aba Conteúdos)

> As 4 abas internas (Devocionais, Séries de Estudo, Pregações, Favoritos) compartilham o mesmo header e barra de abas — apenas o conteúdo principal muda.

#### Tela: Estudos Bíblicos — aba "Devocionais"
**Acesso:** atalho na Home ou aba Conteúdos · **Navega para:** Detalhe do Devocional, Detalhe da Série (via card de série em destaque)
- RF-050 — Card de destaque "Devocional de Hoje" (com opção de áudio), lista horizontal de "Séries em Destaque" com progresso, lista de "Estudos Recentes" com opção de favoritar.

#### Tela: Detalhe do Devocional
**Acesso:** toque no card "Devocional de Hoje" ou em um item de "Estudos Recentes" · **Navega para:** —
- RF-051 — Texto do estudo, versículo-base em destaque, player de áudio complementar (opcional), seção "Para refletir", botão "Marcar como Concluído".

#### Tela: Estudos Bíblicos — aba "Séries de Estudo"
**Acesso:** aba interna "Séries de Estudo" · **Navega para:** Detalhe da Série
- RF-050a (listagem) — Grid 2x2 de séries com imagem, número de capítulos, barra de progresso e status (não iniciada / em andamento / concluída); filtro por status.

#### Tela: Detalhe da Série de Estudo
**Acesso:** toque em uma série · **Navega para:** Detalhe do Devocional/capítulo correspondente
- RF-050a (detalhe) — Progresso geral da série, botão "Continuar Capítulo X", lista de capítulos com 3 estados visuais (concluído / atual / bloqueado).

#### Tela: Estudos Bíblicos — aba "Pregações"
**Acesso:** aba interna "Pregações" · **Navega para:** Detalhe da Pregação
- RF-052 — Listagem texto-primeiro (não depende de vídeo): ícone de documento, título, pregador, data, passagem-base, tags; badge "Vídeo" **apenas** nos itens que possuem vídeo anexado (não é padrão).

#### Tela: Detalhe da Pregação — versão texto
**Acesso:** toque em uma pregação sem vídeo · **Navega para:** —
- RF-052 (detalhe, sem vídeo) — Passagens utilizadas (cards roláveis), corpo do texto com citações bíblicas destacadas intercaladas, seção "Para refletir", botão "Marcar como Lida".

#### Tela: Detalhe da Pregação — versão com vídeo
**Acesso:** toque em uma pregação com badge "Vídeo" · **Navega para:** —
- RF-052 (detalhe, com vídeo) — Mesma estrutura da versão texto, com player de vídeo (thumbnail + progresso de reprodução) adicionado no topo como conteúdo complementar opcional, não substituindo o texto.

#### Tela: Estudos Bíblicos — aba "Favoritos"
**Acesso:** aba interna "Favoritos" · **Navega para:** Detalhe do Devocional / Detalhe da Série / Detalhe da Pregação, conforme o tipo do item
- RF-054 — Lista mista de conteúdo favoritado (devocionais, séries, pregações), com badge indicando o tipo de cada item e filtro por tipo.

#### Requisito transversal do módulo
- RF-053 — Histórico da Palavra do Dia (consulta de versículos de dias anteriores) — **não gerado ainda, backlog**.

---

### 4.7 Avisos

#### Tela: Listagem de Avisos
**Acesso:** atalho "Ver todos" na Home · **Navega para:** Detalhe do Aviso
- RF-070 — Avisos ativos ordenados por data/prioridade; filtro por categoria (Todos, Campanhas, Institucional, Urgente); card de destaque maior para o aviso mais recente/urgente.

#### Tela: Detalhe do Aviso
**Acesso:** toque em um item da Listagem de Avisos · **Navega para:** —
- RF-071 — Conteúdo completo (imagem, categoria, descrição, informações de contato/local quando aplicável) e call-to-action (ex: "Quero me Inscrever").

---

### 4.8 Notificações

#### Tela: Central de Notificações
**Acesso:** ícone de sino no header da Home · **Navega para:** Preferências de Notificação
- RF-072 — Notificações push recebidas, agrupadas por período (Hoje, Ontem, Esta semana), com distinção visual clara entre lidas e não lidas; opção "Marcar todas como lidas".

#### Tela: Preferências de Notificação
**Acesso:** ícone de engrenagem na Central de Notificações · **Navega para:** —
- RF-073 — Toggles por categoria (Eventos, Avisos, Dízimos e Ofertas, Pequenos Grupos, Estudos e Pregações, Transmissões ao Vivo) e por canal (Push, E-mail).

---

### 4.9 Perfil

#### Tela: Perfil
**Acesso:** aba Perfil · **Navega para:** Detalhe do Grupo (membro), Histórico de Contribuições, Meus Eventos Confirmados, Preferências de Notificação, telas institucionais (Termos, Privacidade)
- RF-090 — Visualizar/editar nome, foto, e-mail, telefone, data de nascimento.
- RF-091 — Seção "Meus Grupos" com **lista horizontal rolável** (não card único), já que o usuário pode participar de mais de um grupo simultaneamente.
- RF-092 — Atalho "Comprovantes de Dízimo" → Histórico de Contribuições.
- RF-093 — Seção "Minha Conta" (Comprovantes, Meus Eventos Confirmados, Notificações, Privacidade) e seção "Sobre" (Sobre o App, Termos de Uso, Política de Privacidade).
- RF-094 — Botão "Sair da Conta" (logout).

---

### 4.10 Ao Vivo

Sem tela dedicada gerada — comportamento é condicional dentro da Home:
- RF-060 — O atalho "Ao Vivo" na Home só fica habilitado quando há transmissão ativa; ao tocar, abre o player de vídeo em tela cheia (tela ainda não desenhada, pois depende de definição futura do player).
- RF-061 — Quando não há transmissão, o atalho permanece com aparência neutra/desabilitada na própria Home — não é necessária uma tela própria de "nenhuma transmissão".
- RF-062 — Chat/reações durante a transmissão — **backlog futuro (P3)**.

### 4.11 Servir — Ministérios (aba, antes chamada "Conectar")

> A aba antes chamada "Conectar" foi substituída por **"Servir"**: em vez de um hub genérico de conexão, essa aba agora tem um propósito específico — mostrar os ministérios da igreja e permitir que a pessoa se inscreva para servir, além de dar controle de escalação para quem já é voluntário.

#### Tela: Listagem de Ministérios
**Acesso:** aba Servir · **Navega para:** Detalhe do Ministério
- RF-100 — Exibir todos os ministérios da igreja (ex: Louvor, Mídia, Recepção, Infantil, Intercessão), com nome, descrição breve, imagem e líder responsável.
- RF-101 — Indicar visualmente, em cada item da lista, se a pessoa já é voluntária naquele ministério (badge "Você serve aqui") ou não.
- RF-102 — Filtro/busca por nome ou categoria de ministério.

#### Tela: Detalhe do Ministério
**Acesso:** toque em um ministério na Listagem · **Navega para:** Minha Escalação (se já for voluntário) ou confirmação de inscrição (ação inline, se ainda não for)
- RF-103 — Exibir descrição completa do ministério, líder responsável (com contato), fotos/atividades típicas, e dias/horários em que o ministério normalmente atua.
- RF-104 — **Se a pessoa NÃO for voluntária** desse ministério: exibir botão "Quero Servir", que envia uma solicitação de inscrição ao líder (com aprovação), semelhante ao fluxo de solicitação de Pequenos Grupos (RF-033).
- RF-105 — **Se a pessoa JÁ for voluntária** desse ministério: substituir o botão "Quero Servir" por uma seção "Minha Escalação neste Ministério", mostrando as próximas datas em que a pessoa está escalada para servir, com acesso à tela completa de Escalação (ver abaixo).

#### Tela: Minha Escalação
**Acesso:** a partir do Detalhe do Ministério (quando já é voluntário) ou de um atalho central "Minha Escalação" agregando todos os ministérios · **Navega para:** —
- RF-106 — Listar as datas/horários em que a pessoa está escalada para servir, agrupadas por ministério (caso sirva em mais de um) e por período (Próximas / Anteriores), similar ao padrão de "Meus Eventos Confirmados" (RF-024).
- RF-107 — Para cada escala futura, permitir **confirmar disponibilidade** ou **avisar indisponibilidade** (com opção de justificativa), notificando o líder do ministério.
- RF-108 — Exibir a função/posição da pessoa naquela escala, quando aplicável (ex: "Vocal", "Câmera 2", "Recepção - Entrada Principal").

#### Requisito transversal do módulo
- Uma pessoa pode ser voluntária em **mais de um ministério** simultaneamente (mesmo princípio já aplicado aos Pequenos Grupos, RF-032) — a tela de Minha Escalação deve agregar todas as escalas, independentemente de quantos ministérios a pessoa participe.
- **Pequenos Grupos** (seção 4.4) deixam de ter uma aba própria dedicada e passam a ser acessados exclusivamente pelo atalho já existente na Home (RF-004). Nenhuma alteração é necessária nas telas de Pequenos Grupos já construídas — apenas na rota de acesso.

Backlog futuro (P2/P3), sem telas geradas ainda e sem aba-lar definido no momento (já que a aba "Conectar" que os hospedaria deixou de existir nesse formato):
- RF-080 — Pedido de oração (formulário, com opção de anonimato).
- RF-081 — Fale com a liderança (formulário ou WhatsApp).

> **Nota:** o antigo RF-082 ("Voluntariado / Ministérios") foi **promovido** de item de backlog para funcionalidade principal desta aba, detalhado agora em RF-100 a RF-108.

---

## 5. Requisitos Não Funcionais

| ID | Requisito | Descrição |
|---|---|---|
| RNF-001 | Plataformas | App deve funcionar em iOS e Android (nativo ou híbrido). |
| RNF-002 | Performance | Carregamento da Home em até 2 segundos em conexão 4G. |
| RNF-003 | Segurança de pagamento | Transações de dízimo devem seguir padrões PCI-DSS / gateway certificado, com Pix como método principal (código com expiração de 10 min). |
| RNF-004 | Acessibilidade | Contraste adequado de cores e suporte a leitores de tela (ao menos nas telas críticas: login, dízimo). |
| RNF-005 | Offline-first parcial | Conteúdo já carregado (ex: última Palavra do Dia, eventos) deve ficar em cache para acesso sem internet. |
| RNF-006 | LGPD | Consentimento explícito para uso de dados pessoais e financeiros, com política de privacidade acessível. |
| RNF-007 | Consistência visual | Todas as telas devem seguir os tokens definidos na seção 3 (Design System), incluindo o selo de marca padronizado. |

---

## 6. Status de Priorização

| Prioridade | Telas | Status |
|---|---|---|
| **P0 (essencial)** | Login, Cadastro (3 etapas), Boas-vindas, Home, Agenda, Detalhe de Evento, Meus Eventos Confirmados, Dízimos (fluxo completo: seleção → campanha → valor → Pix → comprovante → histórico), Perfil, Pequenos Grupos (listagem + 2 estados de detalhe) | ✅ 100% completo |
| **P1 (alta)** | Estudos Bíblicos (4 abas + 3 tipos de detalhe), Avisos (listagem + detalhe) | ✅ 100% completo |
| **P2 (média)** | Central de Notificações, Preferências de Notificação | ✅ Completo · Ao Vivo (RF-060/061 resolvidos sem tela dedicada) ✅ · **Servir/Ministérios (RF-100 a RF-108) ⏳ especificado, telas ainda não prototipadas** · Pedido de Oração / Fale com Liderança (RF-080/081) ⏳ backlog sem aba-lar |
| **P3 (futuro)** | Pedido de oração, Fale com a liderança, Voluntariado/Ministérios, Chat ao vivo (RF-062), Histórico da Palavra do Dia (RF-053), Onboarding de apresentação (RF-013), Splash Screen (RF-014) | ⏳ Não iniciado |

---

## 7. Próximos Passos

1. Avaliar se o backlog de P3 (Pedido de Oração, Fale com a Liderança, Voluntariado, Splash Screen, Onboarding de apresentação) deve ser priorizado antes de seguir para desenvolvimento.
2. Consolidar todas as telas geradas em um arquivo Figma único, aplicando a logo real da Nazasul nos espaços reservados (selo de marca) em todas as telas.
3. Revisar o fluxo de pagamento (Pix) com a equipe financeira/secretaria para validar tempos de expiração, geração de comprovante oficial e integração com gateway.
4. Definir o player de transmissão ao vivo (RF-060) quando o fluxo entrar em prioridade.