# Guia de Desenvolvimento - Minha Nazareno

## 🔧 Configuração Inicial

### 1. Instalar Dependências Globais
```bash
# Node.js (recomendado v16 ou superior)
# Baixe em https://nodejs.org/

# Expo CLI (opcional, npm start funciona sem)
npm install -g expo-cli
```

### 2. Configurar Variáveis de Ambiente
```bash
cd app

# Copie o arquivo de exemplo
cp .env.example .env

# Edite .env com suas configurações
# REACT_APP_API_BASE_URL=seu_api_aqui
```

### 3. Instalar Dependências do Projeto
```bash
npm install
```

## 🚀 Executar o Projeto

### Modo Desenvolvimento (Recomendado)
```bash
npm start
```
Você verá um QR code. Opções:
- **iOS**: Abra a câmera e escaneie
- **Android**: Use o app Expo Go e escaneie
- **i**: Emulador iOS
- **a**: Emulador Android
- **w**: Navegador Web

### Modo Produção (Build)
```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

## 📱 Criando sua Primeira Tela

### Estrutura Recomendada

```
src/screens/Home/
├── HomeScreen.tsx      (Componente principal)
├── styles.ts           (Estilos)
└── index.ts            (Export)
```

### Exemplo: HomeScreen.tsx

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { styles } from './styles';

export function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bem-vindo ao Minha Nazareno</Text>
    </View>
  );
}
```

### Exemplo: styles.ts

```typescript
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
});
```

### Exemplo: index.ts

```typescript
export { HomeScreen } from './HomeScreen';
```

## 🧭 Configurando Navegação

Edit `src/navigation/index.ts` (crie o arquivo):

```typescript
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

export function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Início' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

Depois import em `App.tsx`:

```typescript
import { Navigation } from './src/navigation';

export default function App() {
  return <Navigation />;
}
```

## 🔌 Integrando com API

### 1. Configure o Serviço Base (`src/services/api.ts`)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

export default api;
```

### 2. Crie Serviços Específicos (`src/services/users.ts`)

```typescript
import api from './api';

interface User {
  id: string;
  name: string;
  email: string;
}

export const userService = {
  async getAll(): Promise<User[]> {
    const response = await api.get('/users');
    return response.data;
  },

  async getById(id: string): Promise<User> {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async create(user: Omit<User, 'id'>): Promise<User> {
    const response = await api.post('/users', user);
    return response.data;
  },
};
```

### 3. Use nos Componentes

```typescript
import { useEffect, useState } from 'react';
import { userService } from '../services/users';

export function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await userService.getAll();
        setUsers(data);
      } catch (error) {
        console.error('Erro ao buscar usuários:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) return <Text>Carregando...</Text>;

  return (
    // Render users
  );
}
```

## 📦 Adicionando Novas Dependências

```bash
npm install nome-do-pacote

# Com versão específica
npm install nome-do-pacote@1.2.3

# Dependência de desenvolvimento
npm install --save-dev nome-do-pacote
```

## 🧪 Dicas de Desenvolvimento

### Hot Reload
- Salve um arquivo e o app recarrega automaticamente
- Pressione `r` no terminal para reload manual

### Debug
- Pressione `j` no terminal para abrir React Native debugger
- Use `console.log()` para ver mensagens no terminal

### Estrutura de Pasta por Feature
```
src/
├── features/
│   ├── Auth/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── services/
│   │   └── hooks/
│   ├── Home/
│   │   ├── screens/
│   │   ├── components/
│   │   └── hooks/
```

## 🎨 Padrões de Estilo

### Cores
Define em `src/constants/colors.ts`:
```typescript
export const colors = {
  primary: '#007AFF',
  secondary: '#5AC8FA',
  danger: '#FF3B30',
  success: '#34C759',
  background: '#F2F2F7',
  text: '#000000',
  textSecondary: '#666666',
};
```

### Tipografia
Define em `src/constants/typography.ts`:
```typescript
export const typography = {
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
  },
  fontWeight: {
    normal: '400',
    medium: '600',
    bold: '700',
  },
};
```

## 🚨 Tratamento de Erros

```typescript
try {
  const data = await someAsyncOperation();
} catch (error) {
  if (error instanceof Error) {
    console.error('Erro:', error.message);
  } else {
    console.error('Erro desconhecido:', error);
  }
}
```

## 📚 Recursos Úteis

- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [Expo Docs](https://docs.expo.dev/)
- [React Navigation Docs](https://reactnavigation.org/docs/getting-started)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## ❓ Dúvidas Frequentes

### P: Como usar imagens?
**R:** Coloque em `assets/images/` e importe:
```typescript
import { Image } from 'react-native';
<Image source={require('../assets/images/logo.png')} />
```

### P: Como usar fonts customizadas?
**R:** Adicione em `app.json` e use com `fontFamily`

### P: Como fazer persistência de dados?
**R:** Use `AsyncStorage` (já incluso)
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

await AsyncStorage.setItem('key', 'value');
const value = await AsyncStorage.getItem('key');
```

