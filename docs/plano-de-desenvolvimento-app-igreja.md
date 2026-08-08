# Plano de Desenvolvimento — App Minha Nazareno

**Objetivo deste documento:** guiar o desenvolvimento das telas do app em React Native (Expo), na ordem correta de dependência técnica, uma etapa de cada vez. Este plano deve ser seguido em sequência — não pule fases, mesmo que uma tela específica pareça simples, porque cada fase depende de componentes construídos na fase anterior.

**Documentos de referência (ler antes de começar):**
- `requisitos-funcionais-app-igreja.md` — requisitos funcionais completos, organizados por tela, com IDs (RF-XXX) e o Design System (seção 3).
- `README.md` — visão geral do propósito do app.

---

## Como usar este documento

Cada fase abaixo é uma unidade de trabalho independente. Para cada tela dentro da fase:
1. Ler a seção correspondente no `requisitos-funcionais-app-igreja.md` (referenciada pelo ID RF).
2. Construir a tela usando **apenas** componentes já existentes do Design System (Fase 0) — se faltar um componente, criá-lo na pasta de componentes compartilhados antes de usá-lo na tela, nunca duplicar estilo inline.
3. Usar dados mockados em **JSON**, acessados através da camada de `services/` (ver seção "Estratégia de Dados Mockados" abaixo) — nunca importar um arquivo `.json` diretamente dentro de uma tela ou componente.
4. Marcar o checklist de "Definição de Pronto" antes de considerar a tela concluída.
5. Só avançar para a próxima tela/fase depois que a atual estiver funcional e navegável.

---

## Premissas Técnicas

- **Framework:** React Native com Expo.
- **Navegação:** React Navigation — Stack Navigator para fluxos lineares (ex: Cadastro, Detalhe → Voltar) e Bottom Tab Navigator para as 5 abas principais (**Início, Servir, Conteúdos, Dízimos, Perfil**).
- **Dados:** mockados localmente nesta fase. Nenhuma integração de API/backend real ainda — isso é decisão de fase futura, fora deste plano.
- **Autenticação:** o fluxo de telas (Login/Cadastro/Verificação/Biometria) deve ser construído visualmente e com navegação funcional, mas sem lógica real de autenticação (usar `setTimeout` ou navegação direta simulando sucesso).
- **Pagamento Pix:** o QR Code e o código copiável podem ser gerados como placeholders visuais (ex: uma imagem estática ou uma lib de geração de QR a partir de uma string fixa) — a geração real de cobrança Pix depende de gateway, que é decisão futura.
- **Ícones:** usar uma biblioteca de ícones outline consistente (ex: `lucide-react-native` ou `@expo/vector-icons` com o set Feather/Ionicons), mantendo o estilo de linha fina descrito no Design System.
- **Fontes:** usar uma fonte sans-serif com pesos regular/bold/extrabold disponíveis (ex: Inter, via `expo-google-fonts`).

> **Atualização importante:** a aba antes chamada "Conectar" foi substituída pela aba **"Servir"**, dedicada aos ministérios da igreja (listagem, detalhe, inscrição e escalação de serviço). Todas as referências a "Conectar" nas fases abaixo já foram atualizadas para "Servir".

---

## Estratégia de Dados Mockados (importante — ler antes da Fase 1)

Como ainda **não existe banco de dados nem API**, todos os dados usados nas telas devem ser mockados em **arquivos JSON**, estruturados exatamente como uma resposta de API real seria estruturada. O objetivo é que, quando o backend existir, a única mudança necessária seja trocar "de onde" o dado vem — nunca "como" a tela consome esse dado.

### Regra de ouro
**Nenhuma tela ou componente deve importar um arquivo `.json` diretamente.** Toda tela consome os dados através de uma camada de serviço (uma função tipo `getEventos()`, `getGrupos()`, `getContribuicoes()`), que hoje lê do JSON local e amanhã fará um `fetch`/chamada de API — trocando apenas o **interior** da função, nunca a forma como a tela a chama.

```
src/
├── mocks/                     ← arquivos JSON puros, um por entidade
│   ├── eventos.json
│   ├── grupos.json
│   ├── avisos.json
│   ├── contribuicoes.json
│   ├── campanhas.json
│   ├── devocionais.json
│   ├── series-estudo.json
│   ├── pregacoes.json
│   ├── notificacoes.json
│   ├── ministerios.json        ← novo, para o módulo Servir
│   ├── escalas.json            ← novo, para o módulo Servir
│   └── usuario.json
│
├── services/                  ← camada de acesso a dados (a única que sabe se o dado vem de JSON ou de API)
│   ├── eventosService.ts
│   ├── gruposService.ts
│   ├── avisosService.ts
│   ├── contribuicoesService.ts
│   ├── estudosService.ts
│   ├── notificacoesService.ts
│   ├── ministeriosService.ts   ← novo
│   └── usuarioService.ts
│
└── screens/                   ← telas, que só chamam funções de services/, nunca mocks/ diretamente
```

### Exemplo de service (hoje mockado, amanhã real)

```ts
// services/eventosService.ts
import eventosMock from '../mocks/eventos.json';

export async function getEventos() {
  // HOJE: retorna o JSON local
  return eventosMock;

  // AMANHÃ, quando o backend existir, troca-se só o corpo da função:
  // const response = await fetch('https://api.minhanazareno.com/eventos');
  // return response.json();
}

export async function getEventoPorId(id: string) {
  const eventos = await getEventos();
  return eventos.find((evento) => evento.id === id);
}
```

A tela chama sempre assim, independente da fonte real:
```ts
const eventos = await getEventosService.getEventos();
```

### Convenções para os arquivos JSON

- Cada entidade tem um **`id` único** (string), mesmo mockado, simulando o formato que um banco real geraria (ex: `"evt_001"`, `"grp_003"`, `"min_002"`).
- Usar **nomes de campo em português e em `camelCase`**, consistentes com os nomes usados nos requisitos (ex: `tituloEvento`, `dataHora`, `localEvento`, `imagemUrl`), para que a tradução mental entre requisito → JSON → tela seja direta.
- Datas em formato **ISO 8601** (`"2026-08-18T19:00:00"`), nunca como texto já formatado (a formatação "Sábado • 19h" deve ser feita na tela/componente, não no dado).
- Valores monetários em **número puro** (`200.00`), nunca como string formatada (`"R$ 200,00"`) — a formatação de moeda é responsabilidade da tela.
- Campos que hoje não têm dado real (ex: `liderId` de um pequeno grupo ou ministério) devem existir mesmo assim, apontando para um mock relacionado (ex: um `usuarios.json` com o líder), simulando uma relação de banco de dados real (chave estrangeira).

### Exemplo de estrutura de um mock

```json
// mocks/eventos.json
[
  {
    "id": "evt_001",
    "titulo": "Encontro de Jovens",
    "categoria": "jovens",
    "dataHora": "2026-08-09T19:00:00",
    "local": "Auditório",
    "imagemUrl": "https://exemplo.com/imagens/encontro-jovens.jpg",
    "descricao": "Uma noite de louvor, comunhão e mensagem para os jovens da igreja.",
    "confirmados": 128,
    "vagasLimite": null
  }
]
```

```json
// mocks/ministerios.json
[
  {
    "id": "min_001",
    "nome": "Ministério de Louvor",
    "categoria": "louvor",
    "descricao": "Responsável pela adoração nos cultos e eventos especiais.",
    "imagemUrl": "https://exemplo.com/imagens/louvor.jpg",
    "liderId": "usr_010",
    "diasAtuacao": ["domingo", "quinta"],
    "voluntarioIds": ["usr_004", "usr_007"]
  }
]
```

```json
// mocks/escalas.json
[
  {
    "id": "esc_001",
    "ministerioId": "min_001",
    "usuarioId": "usr_004",
    "dataHora": "2026-08-16T19:00:00",
    "funcao": "Vocal",
    "status": "aguardando_confirmacao"
  }
]
```

Essa mesma estrutura deve valer para **todas** as entidades do app (grupos, avisos, contribuições, campanhas, devocionais, séries, pregações, notificações, ministérios, escalas) — sempre pensando "se isso viesse de uma API JSON de verdade, como estaria formatado?".

### Por que isso importa

Quando o banco de dados e a API forem definidos, o trabalho de integração se resume a:
1. Reescrever o **interior** de cada função em `services/` para fazer uma chamada HTTP real, em vez de ler o JSON.
2. Garantir que o formato retornado pela API seja idêntico ao formato JSON já usado.

Nenhuma tela, componente ou lógica de navegação precisa ser tocada nesse momento — é exatamente esse desacoplamento que este padrão garante.

---

## Fase 0 — Fundação (Design System em código)

> Sem essa fase, nenhuma tela deve ser iniciada. Tudo daqui é reutilizado por todas as telas seguintes.

- [ ] **Tema/Tokens:** criar arquivo central de tema (`theme.ts` ou `tokens.ts`) com as cores, tipografia e espaçamentos definidos na seção 3.1/3.2 do documento de requisitos (bg-primary, accent-olive, accent-dark, accent-gold, accent-notification, icon-bg).
- [ ] **Componente `BrandBadge`:** selo de marca (badge navy 32x32 com ícone de cruz) — seção 3.3. Usar um ícone placeholder de cruz até a logo real ser integrada.
- [ ] **Componente `Header`:** variações — header de tela-aba (título + ação opcional à direita) e header de tela-detalhe (seta de voltar + título, com variação de fundo transparente sobre imagem).
- [ ] **Componente `Card`:** card branco padrão (cantos arredondados, sombra suave) e card navy de destaque (fundo escuro, texto branco/dourado).
- [ ] **Componente `Button`:** variações primário (fundo verde-oliva, pill-shaped), secundário (borda, fundo transparente) e destrutivo (texto vermelho/bordô).
- [ ] **Componente `Pill` / `Chip`:** para filtros e tags, com estado ativo/inativo.
- [ ] **Componente `SegmentedControl`:** pill dividida em duas opções (usado em "Próximos/Já realizados", etc.).
- [ ] **Componente `TabBar` interna (underline):** para sub-abas dentro de uma tela (ex: Estudos Bíblicos).
- [ ] **Componente `BottomTabBar`:** as 5 abas principais (Início, Servir, Conteúdos, Dízimos, Perfil), com ícone + label e estado ativo.
- [ ] **Componente `Input`:** campo de formulário com label, ícone circular à esquerda, e variação de senha (com ícone de olho).
- [ ] **Componente `ProgressBar`:** barra de progresso linear (usada em séries de estudo, campanhas, Pix).
- [ ] **Componente `StepIndicator`:** indicador de progresso em etapas (usado no Cadastro).
- [ ] **Componente `Avatar`:** circular, com fallback de iniciais quando não houver foto.
- [ ] **Configuração de navegação:** Stack + Bottom Tabs configurados (mesmo que as telas dentro ainda sejam placeholders vazios nesta fase).

**Definição de Pronto da Fase 0:** todos os componentes acima renderizam corretamente em uma tela de teste/storybook interna, usando os tokens de tema (nenhuma cor ou espaçamento hardcoded fora do tema).

---

## Fase 1 — Autenticação e Onboarding

> Primeira fase de telas reais, porque é o ponto de entrada do app.

1. **Login** (RF-011, RF-012)
2. **Cadastro — Etapa 1: Dados** (RF-010)
3. **Verificação de Telefone — Etapa 2: Contato** (RF-013a)
4. **Ativação de Biometria — Etapa 3: Segurança** (RF-013b)
5. **Boas-vindas pós-cadastro**

**Por que primeiro:** valida que a navegação em Stack, os componentes de formulário (`Input`, `Button`, `StepIndicator`) e o card elevado funcionam de ponta a ponta antes de replicar esse padrão em outras telas.

**Definição de Pronto:** é possível navegar Login → Cadastro → Verificação → Biometria → Boas-vindas → Início, e voltar em qualquer etapa sem quebrar o estado.

---

## Fase 2 — Início (Home)

1. **Início** (RF-001 a RF-007)

**Por que agora:** é a tela raiz de toda navegação subsequente — todos os atalhos (Agenda, Pequenos Grupos, Dízimos, Estudos Bíblicos) partem dela. Construir a Home cedo permite ir plugando cada módulo nos atalhos conforme forem desenvolvidos (podem apontar para telas placeholder até a fase correspondente estar pronta).

**Definição de Pronto:** Home renderiza com dados mockados (saudação, carrossel de versículos, 5 acessos rápidos, eventos, avisos) e a Bottom Tab Bar já navega entre as 5 abas (mesmo que as outras abas ainda estejam vazias).

---

## Fase 3 — Agenda / Eventos

1. **Agenda (Listagem de Eventos)** (RF-020, RF-020a, RF-020b, RF-020c)
2. **Detalhe do Evento** (RF-021, RF-022)
3. **Meus Eventos Confirmados** (RF-024) — reutiliza padrão de card de evento da Agenda

**Por que agora:** é o módulo mais simples em termos de estado (sem pagamento, sem múltiplas variações de card) — bom para validar o padrão de lista + detalhe + navegação de "voltar" antes de ir para módulos mais complexos.

**Definição de Pronto:** navegação completa Home → Agenda → Detalhe do Evento → Confirmar Presença → aparece em "Meus Eventos Confirmados" (pode ser via estado local/mock, sem persistência real ainda).

---

## Fase 4 — Pequenos Grupos

1. **Listagem de Pequenos Grupos** (RF-030)
2. **Detalhe do Grupo — visitante** (RF-031, RF-033)
3. **Detalhe do Grupo — membro** (RF-031 variante, RF-032)

**Por que agora:** reaproveita o padrão de lista + detalhe da Fase 3, mas introduz a lógica de **dois estados diferentes** para a mesma tela de detalhe (visitante vs. membro) — importante estabelecer esse padrão de "tela com variações condicionais" antes de chegar em Servir e Dízimos, que têm ainda mais variações.

**Acesso:** essas telas são acessadas exclusivamente pelo atalho "Pequenos Grupos" na Home (RF-004) — não existe mais uma aba dedicada para isso, já que a aba "Conectar" foi substituída por "Servir" (Fase 5).

**Definição de Pronto:** a mesma rota de Detalhe do Grupo renderiza a versão correta conforme uma prop/mock `isMember: boolean`. Perfil ainda não precisa estar pronto, mas deixe anotado onde a seção "Meus Grupos" vai puxar esses dados futuramente.

---

## Fase 5 — Servir (Ministérios)

> Fase nova: aba antes chamada "Conectar", agora dedicada aos ministérios da igreja e ao controle de escalação de quem já serve.

1. **Listagem de Ministérios** (RF-100, RF-101, RF-102)
2. **Detalhe do Ministério** (RF-103, RF-104, RF-105) — precisa suportar **dois estados**, igual à Fase 4: pessoa ainda não é voluntária (botão "Quero Servir") vs. pessoa já é voluntária (seção "Minha Escalação neste Ministério")
3. **Minha Escalação** (RF-106, RF-107, RF-108) — agrega escalas de todos os ministérios em que a pessoa serve

**Por que agora:** reaproveita diretamente o padrão de "tela com dois estados condicionais" já validado na Fase 4 (Pequenos Grupos) — o Detalhe do Ministério segue a mesma lógica do Detalhe do Grupo (visitante vs. membro), só que aqui o segundo estado ("já é voluntário") desdobra numa tela adicional (Escalação) em vez de só mudar o botão.

**Recomendação técnica:** o botão da Bottom Tab Bar que antes se chamava "Conectar" deve ser renomeado para "Servir" nesta fase, junto com o ícone correspondente (sugestão: ícone de "mãos" ou "coração servindo", mantendo o estilo outline do Design System).

**Definição de Pronto:**
- A Bottom Tab Bar exibe "Servir" no lugar de "Conectar".
- Listagem de Ministérios renderiza com mock de pelo menos 4 ministérios, indicando quais a pessoa já participa.
- Detalhe do Ministério alterna corretamente entre os dois estados (visitante/voluntário) conforme o mock.
- Minha Escalação lista escalas mockadas de pelo menos 2 ministérios diferentes, com ação de confirmar/avisar indisponibilidade funcionando (mesmo que só atualizando estado local).

---

## Fase 6 — Dízimos e Ofertas (fluxo completo)

> Fase mais complexa do app — várias telas encadeadas com estado compartilhado entre elas (tipo de contribuição, campanha escolhida, valor).

1. **Dízimos e Ofertas — seleção** (RF-040, RF-041, RF-046)
2. **Selecionar Campanha** (RF-040a) — só entra no fluxo se o tipo escolhido for "Campanha"
3. **Valor da Contribuição — contexto Campanha** (RF-041 variante)
4. **Pagamento via Pix** (RF-042) — deve suportar os dois contextos (Dízimo/Oferta genérico e Campanha), reaproveitando o mesmo componente de tela com dados diferentes
5. **Confirmação de Pagamento + Comprovante** (RF-043, RF-044)
6. **Histórico de Contribuições** (RF-045)

**Recomendação técnica:** usar um Context ou state manager leve (ex: Zustand ou Context API) para carregar o estado da contribuição (tipo, campanha, valor) através dessas telas, em vez de passar tudo via params de navegação — evita bugs ao voltar/avançar no fluxo.

**Definição de Pronto:** os dois fluxos completos funcionam de ponta a ponta:
- Dízimo/Oferta → Pix → Confirmação
- Campanha → Selecionar Campanha → Valor → Pix → Confirmação
E o Histórico lista itens mockados de ambos os tipos.

---

## Fase 7 — Perfil

1. **Perfil** (RF-090 a RF-094)

**Por que agora, e não antes:** o Perfil referencia diretamente conteúdo de fases anteriores — "Meus Grupos" (Fase 4), "Meus Eventos Confirmados" (Fase 3) e "Comprovantes de Dízimo" (Fase 6). Construir o Perfil antes dessas fases geraria links quebrados ou dados inventados que precisariam ser refeitos depois.

**Definição de Pronto:** todos os atalhos do Perfil navegam corretamente para as telas já construídas nas fases anteriores. A seção "Meus Grupos" exibe lista horizontal (não card único), suportando mais de um grupo.

---

## Fase 8 — Estudos Bíblicos (Conteúdos)

> Módulo com 4 abas internas — construir nesta ordem interna:

1. **Aba Devocionais (listagem)** (RF-050)
2. **Detalhe do Devocional** (RF-051)
3. **Aba Séries de Estudo (listagem)** (RF-050a)
4. **Detalhe da Série de Estudo** (RF-050a detalhe)
5. **Aba Pregações (listagem)** (RF-052) — lembrar: card é **texto-primeiro**, badge de vídeo é exceção, não regra
6. **Detalhe da Pregação — versão texto** (RF-052 detalhe sem vídeo)
7. **Detalhe da Pregação — versão com vídeo** (RF-052 detalhe com vídeo) — reaproveitar o componente da versão texto, adicionando o player condicionalmente no topo
8. **Aba Favoritos** (RF-054)

**Por que agora:** é o módulo com mais telas e mais nuance de conteúdo (texto longo, citações destacadas, progresso de série) — deixar para depois dos módulos "transacionais" (Dízimos, Grupos, Servir) evita retrabalho caso o padrão de tipografia para leitura longa precise de ajustes.

**Definição de Pronto:** as 4 abas internas navegam corretamente dentro da mesma tela (não são 4 rotas separadas, e sim uma tela com TabView), e os 3 tipos de "card favoritável" (devocional, série, pregação) aparecem corretamente na aba Favoritos.

---

## Fase 9 — Avisos

1. **Listagem de Avisos** (RF-070)
2. **Detalhe do Aviso** (RF-071)

**Por que agora:** módulo simples, mas depende do padrão de "card de destaque maior + lista compacta" que já foi validado (Estudos Bíblicos, Devocionais). Boa fase para ir mais rápido.

**Definição de Pronto:** link "Ver todos" da Home (Fase 2) agora aponta para essa tela real em vez de placeholder.

---

## Fase 10 — Notificações

1. **Central de Notificações** (RF-072)
2. **Preferências de Notificação** (RF-073)

**Por que por último entre os módulos de P1/P2:** depende conceitualmente de eventos que já existem em outras partes do app (confirmação de dízimo, lembrete de evento, novo aviso, nova escala de serviço) para que os dados mockados façam sentido — ou seja, é mais fácil escrever notificações de exemplo depois que os outros módulos já existem.

**Definição de Pronto:** o sino no header da Home (Fase 2) agora aponta para essa tela real.

---

## Fase 11 — Ajustes finais e integração cruzada

- [ ] Revisar todos os placeholders de navegação criados nas fases anteriores (ex: atalhos da Home, links do Perfil) e confirmar que todos apontam para telas reais.
- [ ] Confirmar que a Bottom Tab Bar em todas as telas usa "Servir" (não "Conectar") como label da segunda aba.
- [ ] Aplicar a logo real da igreja (quando disponível) no `BrandBadge`, substituindo o ícone placeholder de cruz em todas as telas de uma vez (por estar centralizado em um único componente).
- [ ] Revisar consistência de espaçamento e cores usando os tokens da Fase 0 (nenhum valor hardcoded deve ter escapado).
- [ ] Testar o fluxo completo de ponta a ponta: Login → Home → cada módulo (incluindo Servir) → Perfil → Logout.

---

## Backlog — fora deste plano por enquanto

As telas abaixo **não têm requisitos totalmente especificados ainda** e não devem ser desenvolvidas nesta rodada, apenas deixadas como itens de navegação desabilitados/"em breve" caso apareçam em algum menu:

- Splash Screen (RF-014)
- Onboarding de apresentação (RF-013)
- Pedido de Oração (RF-080)
- Fale com a Liderança (RF-081)
- Player de transmissão Ao Vivo (RF-060/061) — o atalho na Home deve existir visualmente, mas desabilitado, sem navegar para lugar nenhum ainda
- Chat/reações ao vivo (RF-062)
- Histórico da Palavra do Dia (RF-053)

Quando esses requisitos forem detalhados no documento principal, este plano deve ser atualizado com uma nova fase para eles.