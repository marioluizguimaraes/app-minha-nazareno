import usuarioMock from '../mocks/usuario.json';

/**
 * Camada de acesso aos dados do usuário.
 *
 * Este é o único arquivo do módulo de cadastro que sabe de onde o dado vem.
 * Hoje lê do JSON local; quando o backend existir, troca-se apenas o
 * **interior** de cada função por uma chamada HTTP (`api.post(...)`) —
 * nenhuma tela precisa ser alterada.
 */

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  fotoUrl: string | null;
  dataNascimento: string;
  dataCadastro: string;
  telefoneVerificado: boolean;
  biometriaAtiva: boolean;
}

/** Dados coletados na Etapa 1 do cadastro (RF-010). */
export interface NovoUsuario {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
}

/** Latência artificial para que as telas exerçam seus estados de carregamento. */
const LATENCIA_SIMULADA_MS = 600;

/** Janela de reenvio do código OTP, em segundos (RF-013a). */
const SEGUNDOS_PARA_REENVIO = 45;

function aguardar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Enquanto não há backend, o "registro" criado vive em memória durante a sessão.
let usuarioAtual: Usuario = usuarioMock as Usuario;

/** Cadastro com nome, e-mail, telefone e senha (RF-010). */
export async function criarUsuario(dados: NovoUsuario): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);

  // A senha não faz parte da entidade retornada — seria enviada e descartada.
  const { senha: _senha, ...dadosPublicos } = dados;
  usuarioAtual = { ...usuarioAtual, ...dadosPublicos, telefoneVerificado: false };
  return usuarioAtual;
}

/** Envio (e reenvio) do código OTP via SMS/WhatsApp (RF-013a). */
export async function enviarCodigoVerificacao(
  telefone: string,
): Promise<{ expiraEmSegundos: number }> {
  await aguardar(LATENCIA_SIMULADA_MS);
  return { expiraEmSegundos: SEGUNDOS_PARA_REENVIO };
}

/**
 * Verificação do código OTP (RF-013a).
 * Sem backend, qualquer código de 6 dígitos é aceito.
 */
export async function verificarCodigo(telefone: string, codigo: string): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);

  if (codigo.replace(/\D/g, '').length !== 6) {
    throw new Error('Código inválido. Confira os 6 dígitos e tente novamente.');
  }

  usuarioAtual = { ...usuarioAtual, telefone, telefoneVerificado: true };
  return usuarioAtual;
}

/** Preferência de login por biometria (RF-013b). */
export async function salvarPreferenciaBiometria(ativa: boolean): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);
  usuarioAtual = { ...usuarioAtual, biometriaAtiva: ativa };
  return usuarioAtual;
}

/**
 * Autenticação via e-mail/senha (RF-011).
 * Sem backend, qualquer par preenchido é aceito.
 */
export async function autenticar(email: string, senha: string): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);

  if (!email.includes('@') || senha.length < 4) {
    throw new Error('E-mail ou senha inválidos.');
  }

  usuarioAtual = { ...usuarioAtual, email };
  return usuarioAtual;
}

/** Login social Google/Apple (RF-011). */
export async function autenticarComProvedor(provedor: 'google' | 'apple'): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);
  return usuarioAtual;
}

/** Fluxo de "esqueci minha senha" via e-mail/SMS (RF-012). */
export async function solicitarRecuperacaoSenha(email: string): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);

  if (!email.includes('@')) {
    throw new Error('Informe um e-mail válido para receber o link de recuperação.');
  }
}

/** Usuário autenticado no momento — consumido pela Home (Fase 2) e pelo Perfil (Fase 6). */
export async function getUsuario(): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);
  return usuarioAtual;
}

/** Dados editáveis no formulário de Editar Perfil (RF-090). */
export interface DadosEditaveisUsuario {
  nome: string;
  email: string;
  telefone: string;
  dataNascimento: string;
}

/** Atualização de dados pessoais — nome, e-mail, telefone e data de nascimento (RF-090). */
export async function atualizarUsuario(dados: DadosEditaveisUsuario): Promise<Usuario> {
  await aguardar(LATENCIA_SIMULADA_MS);

  if (!dados.nome.trim()) {
    throw new Error('Informe seu nome completo.');
  }
  if (!dados.email.includes('@')) {
    throw new Error('Informe um e-mail válido.');
  }

  usuarioAtual = { ...usuarioAtual, ...dados };
  return usuarioAtual;
}

/**
 * Logout (RF-094).
 * Quando houver backend, é aqui que o token sai do SecureStore e a sessão
 * é invalidada no servidor — a tela continua só chamando `sair()`.
 */
export async function sair(): Promise<void> {
  await aguardar(LATENCIA_SIMULADA_MS);
  usuarioAtual = usuarioMock as Usuario;
}
