# Documentação Técnica — Minha Nazareno

> Referência técnica para desenvolvedores do app Minha Nazareno — stack, arquitetura de pastas, variáveis de ambiente, dependências, decisões de segurança e guia de desenvolvimento.

**Versão:** 1.0 · **Atualizado em:** Agosto 2026

---

## Índice

1. [Tech Stack](#1-tech-stack)
2. [Estrutura de Pastas](#2-estrutura-de-pastas)
3. [Configuração do Ambiente](#3-configuração-do-ambiente)
4. [Dependências](#4-dependências)
5. [Segurança](#5-segurança)
6. [Comandos](#6-comandos)
7. [Próximos Passos](#7-próximos-passos)

---

## 1. Tech Stack

| Camada | Tecnologia | Observação |
|---|---|---|
| Framework | React Native 0.79 + Expo SDK 57 | Managed workflow |
| Linguagem | TypeScript 5.8 | `strict: true` ativado |
| Navegação | React Navigation 7 | Stack + Bottom Tabs |
| HTTP Client | Axios 1.9 | Com interceptors de auth |
| Armazenamento seguro | expo-secure-store | Tokens JWT criptografados |
| Cache offline | AsyncStorage 2.1 | Dados não-sensíveis |
| Biometria | expo-local-authentication | Face ID / Touch ID (RF-013b) |
| Notificações | expo-notifications | Push + preferências por categoria |
| Qualidade | ESLint + Prettier | `eslint-config-expo` |
| Bundler | Metro (Expo) | + `babel-plugin-module-resolver` |
| Plataformas | iOS · Android | Web como suporte secundário |
| Arquitetura RN | New Architecture | `newArchEnabled: true` (Bridgeless) |

---

## 2. Estrutura de Pastas

O repositório separa app e documentação na raiz. Todo o código-fonte vive em `app/`.

```
app-minha-nazareno/
├── app/                          # projeto React Native/Expo
│   ├── src/
│   │   ├── screens/              # uma pasta por tela: Screen.tsx + styles.ts
│   │   ├── components/           # componentes reutilizáveis
│   │   ├── navigation/           # Stack, Tab e rotas tipadas
│   │   ├── services/
│   │   │   └── api.ts            # axios + interceptor de auth
│   │   ├── utils/
│   │   │   └── secureStorage.ts  # wrapper SecureStore
│   │   └── constants/
│   │       ├── colors.ts         # tokens de cor
│   │       ├── spacing.ts        # espaçamento, tipografia, radius
│   │       └── index.ts
│   ├── assets/
│   │   ├── images/
│   │   └── fonts/
│   ├── App.tsx                   # raiz: controle de SplashScreen
│   ├── index.js                  # registerRootComponent(App)
│   ├── app.json                  # config Expo (scheme, plugins, orientação)
│   ├── babel.config.js           # babel-preset-expo + module-resolver
│   ├── tsconfig.json             # extends expo/tsconfig.base
│   ├── .env.example              # modelo de variáveis (EXPO_PUBLIC_)
│   ├── .eslintrc.js
│   ├── .prettierrc
│   └── package.json
├── docs/
│   ├── ESTRUTURA.md
│   ├── DESENVOLVIMENTO.md
│   └── TECNICO.md                # este arquivo
├── requisitos-funcionais-app-igreja.md
├── .gitignore
└── README.md
```

### Convenção de telas

Cada tela vive em sua própria pasta dentro de `src/screens/` com no mínimo dois arquivos:

```
screens/
└── Home/
    ├── HomeScreen.tsx   # componente da tela
    ├── styles.ts        # StyleSheet isolado
    └── index.ts         # export { HomeScreen }
```

---

## 3. Configuração do Ambiente

### Variáveis de ambiente

Expo usa o prefixo `EXPO_PUBLIC_` para variáveis acessíveis no bundle. Variáveis sem este prefixo ficam disponíveis apenas em tempo de build (ex: `app.json` via EAS).

> **Atenção:** tudo que começa com `EXPO_PUBLIC_` fica visível no APK/IPA. Chaves de gateway de pagamento, chaves privadas de push e senhas de banco de dados devem viver exclusivamente em variáveis de servidor ou EAS Secrets — **nunca no bundle**.

```env
# Variáveis públicas — acessíveis no bundle
EXPO_PUBLIC_API_BASE_URL=https://api.example.com
EXPO_PUBLIC_API_VERSION=v1

# Secrets — ficam apenas no servidor / EAS Secrets
# PIX_GATEWAY_SECRET=...
# PUSH_SERVER_KEY=...
```

### Path aliases

Os aliases abaixo estão configurados tanto no TypeScript (`tsconfig.json`) quanto no Babel (`babel.config.js`), garantindo que funcionem em tempo de compilação e em runtime no Metro.

```
"@/*"           → src/*
"@components/*" → src/components/*
"@screens/*"    → src/screens/*
"@services/*"   → src/services/*
"@utils/*"      → src/utils/*
"@constants/*"  → src/constants/*
"@navigation/*" → src/navigation/*
```

### Configuração Expo (`app.json`)

| Campo | Valor | Motivo |
|---|---|---|
| `scheme` | `minha-nazareno` | Deep linking e fluxo OAuth (login social) |
| `orientation` | `portrait` | App não suporta rotação (decisão de UX) |
| `newArchEnabled` | `true` | Ativa Bridgeless Mode (melhor performance) |
| `infoPlist.NSFaceIDUsageDescription` | string | Apple rejeita o app sem esta string ao usar Face ID |
| `plugins` | 3 plugins | secure-store, local-auth, notifications |

---

## 4. Dependências

### Produção

| Pacote | Categoria | Motivo |
|---|---|---|
| `expo ^57` | core | Framework managed: build, updates OTA, plugins nativos |
| `react-native 0.79` | core | Engine nativo iOS/Android |
| `@react-navigation/native` | navegação | Container de navegação |
| `@react-navigation/stack` | navegação | Navegação em pilha (Auth → Home) |
| `@react-navigation/bottom-tabs` | navegação | Bottom Tab Bar com 5 abas |
| `react-native-gesture-handler` | **obrigatório** | Peer dep do `@react-navigation/stack` — sem ele o app crasha |
| `react-native-reanimated` | **obrigatório** | Animações suaves de transição entre telas |
| `react-native-screens` | navegação | Otimização de memória: telas como views nativas |
| `react-native-safe-area-context` | navegação | Respeita notch, Dynamic Island, home indicator |
| `expo-secure-store` | **segurança** | Tokens JWT em Keychain (iOS) / Keystore (Android) |
| `expo-local-authentication` | **segurança** | Biometria para login (RF-013b) |
| `expo-notifications` | feature | Push notifications com preferências por categoria (RF-072/073) |
| `expo-splash-screen` | feature | Controle programático da splash (evita flash de tela branca) |
| `@react-native-async-storage/async-storage` | feature | Cache offline: eventos, devocionais, palavra do dia (RNF-005) |
| `axios` | http | Cliente HTTP com interceptors de auth e timeout configurado |

### Desenvolvimento

| Pacote | Motivo |
|---|---|
| `typescript ~5.8` | Compilador TypeScript |
| `@types/react ~19.0` | Tipos do React (RN 0.71+ já inclui seus próprios tipos) |
| `@babel/core ^7.26` | Compilação Babel (requerido pelo Metro) |
| `babel-plugin-module-resolver` | Resolve aliases `@/*` em runtime no Metro |
| `eslint` + `eslint-config-expo` | Linting com regras oficiais do Expo |
| `prettier` | Formatação automática (integrada ao ESLint) |

### A adicionar conforme o uso

Adicionar somente quando a feature correspondente for desenvolvida:

| Pacote | Feature |
|---|---|
| `expo-image-picker` | Foto de perfil (RF-090) |
| `expo-av` | Player de áudio/vídeo — pregações e transmissão ao vivo (RF-060) |
| `expo-linking` | Deep links a partir de notificações |
| `react-native-maps` | Mini-mapa no detalhe de evento (RF-021) |

---

## 5. Segurança

### Armazenamento de dados

| Dado | Onde guardar | Justificativa |
|---|---|---|
| JWT / refresh token | **SecureStore** | Criptografado pelo Keychain/Keystore do SO |
| ID do usuário | **SecureStore** | Dado de identidade — não expor em texto plano |
| Cache de eventos/devocionais | AsyncStorage | Dados públicos, sem risco de exposição |
| Preferências de UI | AsyncStorage | Dados não-sensíveis |
| Chaves de gateway (Pix) | **Somente servidor** | Nunca no bundle — violaria PCI-DSS (RNF-003) |

### Fluxo de autenticação

1. **Login com e-mail/senha ou OAuth** — API retorna JWT + refresh token. Ambos gravados via `secureStorage.set()` — nunca em variável de estado ou AsyncStorage.

2. **Interceptor de requisição** — `src/services/api.ts` lê o token do SecureStore a cada requisição e injeta o header `Authorization: Bearer …` automaticamente.

3. **Token expirado (401)** — O interceptor de response apaga o token e redireciona para a tela de Login. Não expõe o erro bruto da API ao usuário.

4. **Logout** — `secureStorage.clear()` apaga `auth_token`, `refresh_token` e `user_id` de uma vez.

### Pagamento via Pix (RNF-003)

> **O app nunca gera o código Pix diretamente.** A geração do QR Code e do código copia-e-cola é responsabilidade exclusiva do backend (gateway certificado). O app apenas exibe o payload recebido e monitora a confirmação via polling ou webhook. Validade de 10 minutos deve ser controlada pelo servidor.

### LGPD (RNF-006)

| Requisito | Status |
|---|---|
| Consentimento explícito no cadastro | Previsto no RF |
| Biometria é opcional ("Pular por agora" na Etapa 3) | Previsto no RF |
| Política de Privacidade acessível no Perfil | Previsto no RF |
| Dados financeiros transmitidos apenas via HTTPS | Garantido pelo axios |
| Tokens armazenados com criptografia do SO | expo-secure-store |

---

## 6. Comandos

Todos os comandos rodam a partir de `app/`.

| Comando | Descrição |
|---|---|
| `npm start` | Inicia o Metro bundler + Expo Dev Tools |
| `npm run android` | Abre no emulador Android / device conectado |
| `npm run ios` | Abre no simulador iOS (requer macOS) |
| `npm run web` | Abre no navegador via Metro web |
| `npm run type-check` | Roda `tsc --noEmit` — valida tipos sem compilar |
| `npm run lint` | Executa ESLint em todos os `.ts` e `.tsx` |
| `npm install` | Instala dependências após alterar o `package.json` |

> **Testando no celular físico:** instale o **Expo Go** no celular. Após `npm start`, escaneie o QR code — iOS com a câmera nativa, Android com o próprio Expo Go.

---

## 7. Próximos Passos

Sequência recomendada para o desenvolvimento, partindo da infraestrutura já configurada:

| # | Tarefa | Prioridade |
|---|---|---|
| 1 | Configurar navegação raiz em `src/navigation/` (AuthStack + AppTabs) | P0 |
| 2 | Implementar telas de Login e Cadastro (3 etapas) | P0 |
| 3 | Criar tela Home com estrutura de seções | P0 |
| 4 | Configurar `src/services/auth.ts` com login e refresh token | P0 |
| 5 | Definir Design Tokens finais (cores do brand real: navy, gold, olive) | P1 |
| 6 | Adicionar `expo-av` e implementar player de pregações | P1 |
| 7 | Integrar gateway de Pix com validação de webhook no backend | P1 |
| 8 | Configurar EAS Build e EAS Submit para publicação nas lojas | P2 |
