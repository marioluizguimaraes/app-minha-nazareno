# Minha Nazareno 🙏

Um aplicativo feito para aproximar a Igreja Nazarena da vida de cada membro.

---

## 📱 Sobre o Projeto

O **Minha Nazareno** é um aplicativo mobile desenvolvido com **React Native e Expo**, pensado para ser o primeiro lugar que um membro ou visitante abre quando quer saber o que está acontecendo na comunidade.

A ideia é simples: **fé, comunidade e praticidade em um só lugar.**

### Visão

Cada tela foi desenhada com cuidado para transmitir acolhimento — cores quentes, tipografia clara, e uma identidade visual que carrega o símbolo da Igreja Nazarena (a cruz com a chama) em todos os cantos do app, sem nunca parecer pesado ou burocrático.

A prioridade sempre foi: **o que um membro de verdade precisa no dia a dia da igreja?**

---

## ✨ Funcionalidades Principais

- 🏠 **Home Acolhedora** — Saudação pelo nome, versículo do dia e resumo de próximos eventos
- 📅 **Agenda Completa** — Veja, filtre e confirme presença em eventos da igreja
- 👥 **Pequenos Grupos** — Encontre, faça parte e gerencie suas células
- 💰 **Dízimos e Ofertas** — Contribua via Pix de forma segura e prática
- 📖 **Crescimento Espiritual** — Devocionais diários e séries de estudo
- 📢 **Avisos e Campanhas** — Fique por dentro de tudo que acontece
- 🔔 **Notificações Personalizadas** — Receba só o que interessa para você
- 👤 **Perfil Pessoal** — Seus dados, grupos, eventos confirmados e comprovantes

---

## 🚀 Quick Start

### Pré-requisitos

- Node.js 16+
- npm ou yarn
- (Opcional) Expo Go app no seu celular para testar

### Instalação

```bash
# Clone o repositório
git clone https://github.com/marioluizguimaraes/app-minha-nazareno.git
cd app-minha-nazareno

# Entre na pasta do app
cd app

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm start
```

### Testando o App

Após rodar `npm start`, você verá um QR code. Escolha uma opção:

- **iOS**: Abra a câmera e escaneie o QR code
- **Android**: Abra o app Expo Go e escaneie o QR code
- **Emulador iOS**: Pressione `i`
- **Emulador Android**: Pressione `a`
- **Web**: Pressione `w`

---

## 📂 Estrutura do Repositório

```
app-minha-nazareno/
│
├── 📂 app/                              # Projeto React Native
│   ├── 📂 src/
│   │   ├── screens/                     # Telas do aplicativo
│   │   ├── components/                  # Componentes reutilizáveis
│   │   ├── navigation/                  # Rotas e navegação
│   │   ├── services/                    # Serviços de API
│   │   ├── utils/                       # Funções auxiliares
│   │   └── constants/                   # Cores, espaçamentos, constantes
│   ├── 📂 assets/
│   │   ├── images/                      # Imagens do app
│   │   └── fonts/                       # Fontes customizadas
│   ├── app.json                         # Configuração Expo
│   ├── App.tsx                          # Componente raiz
│   ├── tsconfig.json                    # TypeScript
│   ├── package.json                     # Dependências
│   └── .env.example                     # Variáveis de ambiente
│
├── 📂 docs/                             # Documentação
│   ├── ESTRUTURA.md                     # Organização técnica detalhada
│   └── DESENVOLVIMENTO.md               # Guia passo a passo
│
├── requisitos-funcionais-app-igreja.md  # Especificações completas
└── README.md                            # Este arquivo
```

---

## 🛠️ Tech Stack

| Tecnologia | Descrição |
|-----------|-----------|
| **React Native** | Framework para desenvolvimento mobile |
| **Expo** | Tooling integrado e managed services |
| **TypeScript** | Tipagem estática segura |
| **React Navigation** | Roteamento e navegação |
| **Axios** | Cliente HTTP para requisições |
| **React Hooks** | Gerenciamento de estado moderno |

---

## 👨‍💻 Desenvolvimento

### Padrões de Código

- ✅ TypeScript em todos os arquivos
- ✅ Componentes funcionais com hooks
- ✅ Estrutura por feature/tela
- ✅ Estilos com `StyleSheet` do React Native
- ✅ Constantes centralizadas

### Criando uma Nova Tela

```
1. Crie a pasta: app/src/screens/NomeDaTela/
2. Adicione os arquivos:
   - NomeDaTela.tsx  (componente)
   - styles.ts       (estilos)
   - index.ts        (export)
3. Configure a rota em app/src/navigation/
```

Exemplo básico:

```typescript
// app/src/screens/Home/HomeScreen.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { styles } from './styles';

export function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bem-vindo!</Text>
    </View>
  );
}
```

```typescript
// app/src/screens/Home/styles.ts
import { StyleSheet } from 'react-native';
import { colors, spacing } from '@/constants';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
});
```

### Integrando com API

```typescript
// app/src/services/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

export default api;
```

```typescript
// app/src/services/users.ts
import api from './api';

export const userService = {
  async getAll() {
    const response = await api.get('/users');
    return response.data;
  },
};
```

---

## 📦 Scripts Disponíveis

```bash
cd app

# Iniciar servidor de desenvolvimento
npm start

# Executar no Android
npm start -- --android

# Executar no iOS
npm start -- --ios

# Executar na web
npm start -- --web

# Instalar dependências
npm install

# Atualizar dependências
npm update
```

---

## 📖 Documentação

### Para Entender o Projeto

- **[requisitos-funcionais-app-igreja.md](./requisitos-funcionais-app-igreja.md)** — Especificações completas de cada tela e funcionalidade

### Para Começar a Desenvolver

- **[docs/ESTRUTURA.md](./docs/ESTRUTURA.md)** — Organização técnica e estrutura de pastas
- **[docs/DESENVOLVIMENTO.md](./docs/DESENVOLVIMENTO.md)** — Guia detalhado sobre como criar telas, usar navegação, integrar APIs

---

## 🎨 Customização

### Alterar Cores

Edite `app/src/constants/colors.ts` para mudar a paleta de cores do app.

### Adicionar Fontes

1. Coloque as fontes em `app/assets/fonts/`
2. Adicione em `app/app.json` na seção `plugins`
3. Use via `fontFamily` nos estilos

---

## 🐛 Reportar Bugs

Abra uma [issue no GitHub](https://github.com/marioluizguimaraes/app-minha-nazareno/issues) descrevendo:

- Comportamento esperado
- Comportamento atual
- Passos para reproduzir
- Dispositivo e versão do app

---

## 📝 Status do Projeto

**Fase atual:** Desenvolvimento do código

✅ Design completo (todas as telas)  
✅ Ambiente configurado  
🔄 Desenvolvimento das telas  
📋 Integração com backend  
📋 Testes  
📋 Deploy  

**Funcionalidades ainda no radar:**
- Pedido de oração e canal direto com liderança
- Área de voluntariado e ministérios
- Splash screen customizada

---

## 💡 Dicas Úteis

- Use `console.log()` para debug — as mensagens aparecem no terminal
- Pressione `r` no terminal para recarregar o app (hot reload)
- Pressione `j` no terminal para abrir o React Native debugger
- Consulte [React Native Docs](https://reactnative.dev/) para referências

---

## 📄 Licença

ISC

## 👥 Desenvolvedor

- **mario.guimarães@strategi.in**

---

**Um projeto feito com fé, propósito e muito carinho pela comunidade Minha Nazareno.** ✝️

*Última atualização: Agosto 2026*
