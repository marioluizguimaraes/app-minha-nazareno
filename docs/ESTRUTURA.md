# Estrutura do Projeto - Minha Nazareno

## Organização de Pastas

```
app-minha-nazareno/
├── app/                          # Projeto React Native
│   ├── src/
│   │   ├── screens/              # Telas do aplicativo
│   │   ├── components/           # Componentes reutilizáveis
│   │   ├── navigation/           # Configuração de rotas
│   │   ├── services/             # Serviços de API
│   │   ├── utils/                # Funções auxiliares
│   │   └── constants/            # Constantes da aplicação
│   ├── assets/
│   │   ├── images/               # Imagens do app
│   │   └── fonts/                # Fontes customizadas
│   ├── app.json                  # Configuração Expo
│   ├── App.tsx                   # Componente raiz
│   ├── index.js                  # Ponto de entrada
│   ├── package.json              # Dependências
│   ├── tsconfig.json             # Configuração TypeScript
│   ├── .env.example              # Variáveis de ambiente (exemplo)
│   └── .gitignore                # Ignorar arquivos
│
├── docs/                         # Documentação
│   └── ESTRUTURA.md             # Este arquivo
│
├── requisitos-funcionais-app-igreja.md   # Especificação
└── README.md                     # Informações do repositório
```

## Dependências Instaladas

### Core
- **expo**: Framework React Native com tooling integrado
- **react**: Biblioteca React
- **react-native**: Framework nativo mobile

### Navegação
- **@react-navigation/native**: Stack de navegação
- **@react-navigation/stack**: Navegação em pilha
- **@react-navigation/bottom-tabs**: Abas na base
- **react-native-screens**: Performance otimizado
- **react-native-safe-area-context**: Áreas seguras

### Utils
- **axios**: Requisições HTTP
- **expo-status-bar**: Customizar barra de status

## Como Começar

1. Entre na pasta do app:
   ```bash
   cd app
   ```

2. Inicie o Expo:
   ```bash
   npm start
   ```

3. Escaneie o QR code com Expo Go (celular) ou pressione opções para emulador

## Estrutura de Arquivos

### src/screens/
Crie uma pasta para cada tela e coloque o arquivo principal:
```
screens/
├── Home/
│   ├── HomeScreen.tsx
│   └── styles.ts
├── Profile/
│   ├── ProfileScreen.tsx
│   └── styles.ts
└── ...
```

### src/components/
Componentes reutilizáveis:
```
components/
├── Button/
│   ├── Button.tsx
│   └── styles.ts
├── Header/
│   ├── Header.tsx
│   └── styles.ts
└── ...
```

### src/services/
Configuração de API:
```
services/
├── api.ts              # Configuração axios
├── auth.ts             # Serviço de autenticação
├── users.ts            # Serviço de usuários
└── ...
```

## Próximos Passos

1. Configure suas APIs em `src/services/api.ts`
2. Comece a criar telas em `src/screens/`
3. Adicione componentes conforme necessário em `src/components/`
4. Configure a navegação em `src/navigation/`
