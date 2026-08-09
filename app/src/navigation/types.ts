import type { NavigatorScreenParams } from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/**
 * Pilha raiz: fluxo de autenticação + entrada no app logado.
 * O telefone é o único dado que precisa atravessar telas por enquanto —
 * quando o fluxo crescer, migrar para um Context de cadastro.
 */
export type RootStackParamList = {
  Login: undefined;
  CadastroDados: undefined;
  VerificacaoTelefone: { telefone: string };
  Biometria: undefined;
  BoasVindas: undefined;
  App: undefined;
};

/** As 5 abas principais (seção 2.1 dos requisitos). */
export type AppTabParamList = {
  Inicio: NavigatorScreenParams<InicioStackParamList> | undefined;
  Servir: NavigatorScreenParams<ServirStackParamList> | undefined;
  Conteudos: NavigatorScreenParams<ConteudosStackParamList> | undefined;
  Dizimos: NavigatorScreenParams<DizimosStackParamList> | undefined;
  Perfil: undefined;
};

/**
 * Aba Início: a Home e o módulo de Agenda/Eventos (Fase 3), que é alcançado
 * a partir dela. Fica dentro da aba para que a Bottom Tab Bar continue
 * visível nessas telas, como nos protótipos.
 */
export type InicioStackParamList = {
  Home: undefined;
  AgendaLista: undefined;
  EventoDetalhe: { eventoId: string };
  MeusEventos: undefined;
  AvisosLista: undefined;
  AvisoDetalhe: { avisoId: string };
  GruposLista: undefined;
  GrupoDetalhe: { grupoId: string };
  NotificacoesLista: undefined;
  Preferencias: undefined;
  EditarPerfil: undefined;
  TermosUso: undefined;
  PoliticaPrivacidade: undefined;
  SobreApp: undefined;
};

/**
 * Aba Servir: Ministérios e a escalação de quem já serve (Fase 5).
 */
export type ServirStackParamList = {
  MinisteriosLista: undefined;
  MinisterioDetalhe: { ministerioId: string };
  Escalacao: undefined;
};

/**
 * Aba Conteúdos: Estudos Bíblicos e os detalhes de cada tipo (Fase 7).
 * As 4 abas internas NÃO são rotas — vivem como estado da tela de listagem.
 */
export type ConteudosStackParamList = {
  EstudosLista: undefined;
  DevocionalDetalhe: { devocionalId: string };
  SerieDetalhe: { serieId: string };
  PregacaoDetalhe: { pregacaoId: string };
};

/**
 * Fluxo de Dízimos e Ofertas (Fase 5), dentro da aba Dízimos.
 * O estado da contribuição (tipo, campanha, valor) não trafega por params —
 * fica no ContribuicaoContext, conforme recomendação do plano.
 */
export type DizimosStackParamList = {
  DizimosSelecao: undefined;
  SelecionarCampanha: undefined;
  ValorContribuicao: undefined;
  PagamentoPix: undefined;
  ConfirmacaoPagamento: undefined;
  Historico: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = StackScreenProps<
  RootStackParamList,
  T
>;

/** Aliases por contexto, para as telas declararem a que fluxo pertencem. */
export type AuthScreenProps<T extends keyof RootStackParamList> = RootScreenProps<T>;
export type CadastroScreenProps<T extends keyof RootStackParamList> = RootScreenProps<T>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = BottomTabScreenProps<
  AppTabParamList,
  T
>;

export type DizimosScreenProps<T extends keyof DizimosStackParamList> = StackScreenProps<
  DizimosStackParamList,
  T
>;

export type InicioScreenProps<T extends keyof InicioStackParamList> = StackScreenProps<
  InicioStackParamList,
  T
>;

export type ConteudosScreenProps<T extends keyof ConteudosStackParamList> = StackScreenProps<
  ConteudosStackParamList,
  T
>;

export type ServirScreenProps<T extends keyof ServirStackParamList> = StackScreenProps<
  ServirStackParamList,
  T
>;

/** Alias para as telas do módulo de Agenda, que vivem na pilha de Início. */
export type AgendaScreenProps<T extends keyof InicioStackParamList> = InicioScreenProps<T>;

/** Alias para as telas de Pequenos Grupos, que vivem na pilha de Início (RF-004). */
export type GruposScreenProps<T extends keyof InicioStackParamList> = InicioScreenProps<T>;
