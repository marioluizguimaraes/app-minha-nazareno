import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/biometria_screen.dart';
import '../../features/auth/boas_vindas_screen.dart';
import '../../features/auth/cadastro_dados_screen.dart';
import '../../features/auth/login_screen.dart';
import '../../features/auth/verificacao_telefone_screen.dart';
import '../../features/conteudos/devocional_detalhe_screen.dart';
import '../../features/conteudos/estudos_screen.dart';
import '../../features/conteudos/pregacao_detalhe_screen.dart';
import '../../features/conteudos/serie_detalhe_screen.dart';
import '../../features/dizimos/confirmacao_pagamento_screen.dart';
import '../../features/dizimos/dizimos_screen.dart';
import '../../features/dizimos/historico_contribuicoes_screen.dart';
import '../../features/dizimos/pagamento_pix_screen.dart';
import '../../features/dizimos/selecionar_campanha_screen.dart';
import '../../features/dizimos/valor_contribuicao_screen.dart';
import '../../features/inicio/agenda_screen.dart';
import '../../features/inicio/aviso_detalhe_screen.dart';
import '../../features/inicio/avisos_screen.dart';
import '../../features/inicio/editar_perfil_screen.dart';
import '../../features/inicio/evento_detalhe_screen.dart';
import '../../features/inicio/grupo_detalhe_screen.dart';
import '../../features/inicio/grupos_screen.dart';
import '../../features/inicio/home_screen.dart';
import '../../features/inicio/meus_eventos_screen.dart';
import '../../features/inicio/notificacoes_screen.dart';
import '../../features/inicio/politica_privacidade_screen.dart';
import '../../features/inicio/preferencias_notificacao_screen.dart';
import '../../features/inicio/sobre_app_screen.dart';
import '../../features/inicio/termos_uso_screen.dart';
import '../../features/perfil/perfil_screen.dart';
import '../../features/servir/escalacao_screen.dart';
import '../../features/servir/ministerio_detalhe_screen.dart';
import '../../features/servir/ministerios_screen.dart';
import '../../widgets/app_tabs_scaffold.dart';

/// Nomes de rota — espelham as chaves de app/src/navigation/types.ts.
class AppRoutes {
  AppRoutes._();

  // Pilha raiz (fluxo de autenticação)
  static const login = 'login';
  static const cadastroDados = 'cadastroDados';
  static const verificacaoTelefone = 'verificacaoTelefone';
  static const biometria = 'biometria';
  static const boasVindas = 'boasVindas';

  // Aba Início
  static const home = 'home';
  static const agendaLista = 'agendaLista';
  static const eventoDetalhe = 'eventoDetalhe';
  static const meusEventos = 'meusEventos';
  static const avisosLista = 'avisosLista';
  static const avisoDetalhe = 'avisoDetalhe';
  static const gruposLista = 'gruposLista';
  static const grupoDetalhe = 'grupoDetalhe';
  static const notificacoesLista = 'notificacoesLista';
  static const preferencias = 'preferencias';
  static const editarPerfil = 'editarPerfil';
  static const termosUso = 'termosUso';
  static const politicaPrivacidade = 'politicaPrivacidade';
  static const sobreApp = 'sobreApp';

  // Aba Servir
  static const ministeriosLista = 'ministeriosLista';
  static const ministerioDetalhe = 'ministerioDetalhe';
  static const escalacao = 'escalacao';

  // Aba Conteúdos
  static const estudosLista = 'estudosLista';
  static const devocionalDetalhe = 'devocionalDetalhe';
  static const serieDetalhe = 'serieDetalhe';
  static const pregacaoDetalhe = 'pregacaoDetalhe';

  // Aba Dízimos
  static const dizimosSelecao = 'dizimosSelecao';
  static const selecionarCampanha = 'selecionarCampanha';
  static const valorContribuicao = 'valorContribuicao';
  static const pagamentoPix = 'pagamentoPix';
  static const confirmacaoPagamento = 'confirmacaoPagamento';
  static const historico = 'historico';

  // Aba Perfil
  static const perfil = 'perfil';
}

final _rootNavigatorKey = GlobalKey<NavigatorState>();
final _shellNavigatorKeyInicio = GlobalKey<NavigatorState>(debugLabel: 'inicio');
final _shellNavigatorKeyServir = GlobalKey<NavigatorState>(debugLabel: 'servir');
final _shellNavigatorKeyConteudos = GlobalKey<NavigatorState>(debugLabel: 'conteudos');
final _shellNavigatorKeyDizimos = GlobalKey<NavigatorState>(debugLabel: 'dizimos');
final _shellNavigatorKeyPerfil = GlobalKey<NavigatorState>(debugLabel: 'perfil');

/// Router do app — espelha a árvore de app/src/navigation:
/// RootNavigator (Login…BoasVindas) → AppTabs (5 abas, cada uma com sua
/// própria pilha interna).
final appRouter = GoRouter(
  navigatorKey: _rootNavigatorKey,
  initialLocation: '/login',
  routes: [
    // --- Pilha raiz: fluxo de autenticação -------------------------------
    GoRoute(
      path: '/login',
      name: AppRoutes.login,
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/cadastro-dados',
      name: AppRoutes.cadastroDados,
      builder: (context, state) => const CadastroDadosScreen(),
    ),
    GoRoute(
      path: '/verificacao-telefone',
      name: AppRoutes.verificacaoTelefone,
      // O telefone é passado via `extra` (state.go(..., extra: telefone)),
      // espelhando o param `{ telefone: string }` de RootStackParamList.
      builder: (context, state) =>
          VerificacaoTelefoneScreen(telefone: state.extra as String? ?? ''),
    ),
    GoRoute(
      path: '/biometria',
      name: AppRoutes.biometria,
      builder: (context, state) => const BiometriaScreen(),
    ),
    GoRoute(
      path: '/boas-vindas',
      name: AppRoutes.boasVindas,
      builder: (context, state) => const BoasVindasScreen(),
    ),

    // --- AppTabs: 5 abas fixas, cada uma com pilha própria ----------------
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) => AppTabsScaffold(navigationShell: navigationShell),
      branches: [
        // Aba Início
        StatefulShellBranch(
          navigatorKey: _shellNavigatorKeyInicio,
          routes: [
            GoRoute(
              path: '/inicio',
              name: AppRoutes.home,
              builder: (context, state) => const HomeScreen(),
              routes: [
                GoRoute(
                  path: 'agenda',
                  name: AppRoutes.agendaLista,
                  builder: (context, state) => const AgendaScreen(),
                ),
                GoRoute(
                  path: 'eventos/:eventoId',
                  name: AppRoutes.eventoDetalhe,
                  builder: (context, state) =>
                      EventoDetalheScreen(eventoId: state.pathParameters['eventoId']!),
                ),
                GoRoute(
                  path: 'meus-eventos',
                  name: AppRoutes.meusEventos,
                  builder: (context, state) => const MeusEventosScreen(),
                ),
                GoRoute(
                  path: 'avisos',
                  name: AppRoutes.avisosLista,
                  builder: (context, state) => const AvisosScreen(),
                ),
                GoRoute(
                  path: 'avisos/:avisoId',
                  name: AppRoutes.avisoDetalhe,
                  builder: (context, state) =>
                      AvisoDetalheScreen(avisoId: state.pathParameters['avisoId']!),
                ),
                GoRoute(
                  path: 'grupos',
                  name: AppRoutes.gruposLista,
                  builder: (context, state) => const GruposScreen(),
                ),
                GoRoute(
                  path: 'grupos/:grupoId',
                  name: AppRoutes.grupoDetalhe,
                  builder: (context, state) =>
                      GrupoDetalheScreen(grupoId: state.pathParameters['grupoId']!),
                ),
                GoRoute(
                  path: 'notificacoes',
                  name: AppRoutes.notificacoesLista,
                  builder: (context, state) => const NotificacoesScreen(),
                ),
                GoRoute(
                  path: 'preferencias',
                  name: AppRoutes.preferencias,
                  builder: (context, state) => const PreferenciasNotificacaoScreen(),
                ),
                GoRoute(
                  path: 'editar-perfil',
                  name: AppRoutes.editarPerfil,
                  builder: (context, state) => const EditarPerfilScreen(),
                ),
                GoRoute(
                  path: 'termos-uso',
                  name: AppRoutes.termosUso,
                  builder: (context, state) => const TermosUsoScreen(),
                ),
                GoRoute(
                  path: 'politica-privacidade',
                  name: AppRoutes.politicaPrivacidade,
                  builder: (context, state) => const PoliticaPrivacidadeScreen(),
                ),
                GoRoute(
                  path: 'sobre-app',
                  name: AppRoutes.sobreApp,
                  builder: (context, state) => const SobreAppScreen(),
                ),
              ],
            ),
          ],
        ),

        // Aba Servir
        StatefulShellBranch(
          navigatorKey: _shellNavigatorKeyServir,
          routes: [
            GoRoute(
              path: '/servir',
              name: AppRoutes.ministeriosLista,
              builder: (context, state) => const MinisteriosScreen(),
              routes: [
                // Estática antes da dinâmica: senão ':ministerioId' casa
                // com "escalacao" como se fosse um id de ministério.
                GoRoute(
                  path: 'escalacao',
                  name: AppRoutes.escalacao,
                  builder: (context, state) => const EscalacaoScreen(),
                ),
                GoRoute(
                  path: ':ministerioId',
                  name: AppRoutes.ministerioDetalhe,
                  builder: (context, state) => MinisterioDetalheScreen(
                    ministerioId: state.pathParameters['ministerioId']!,
                  ),
                ),
              ],
            ),
          ],
        ),

        // Aba Conteúdos
        StatefulShellBranch(
          navigatorKey: _shellNavigatorKeyConteudos,
          routes: [
            GoRoute(
              path: '/conteudos',
              name: AppRoutes.estudosLista,
              builder: (context, state) => const EstudosScreen(),
              routes: [
                GoRoute(
                  path: 'devocionais/:devocionalId',
                  name: AppRoutes.devocionalDetalhe,
                  builder: (context, state) => DevocionalDetalheScreen(
                    devocionalId: state.pathParameters['devocionalId']!,
                  ),
                ),
                GoRoute(
                  path: 'series/:serieId',
                  name: AppRoutes.serieDetalhe,
                  builder: (context, state) =>
                      SerieDetalheScreen(serieId: state.pathParameters['serieId']!),
                ),
                GoRoute(
                  path: 'pregacoes/:pregacaoId',
                  name: AppRoutes.pregacaoDetalhe,
                  builder: (context, state) => PregacaoDetalheScreen(
                    pregacaoId: state.pathParameters['pregacaoId']!,
                  ),
                ),
              ],
            ),
          ],
        ),

        // Aba Dízimos
        StatefulShellBranch(
          navigatorKey: _shellNavigatorKeyDizimos,
          routes: [
            GoRoute(
              path: '/dizimos',
              name: AppRoutes.dizimosSelecao,
              builder: (context, state) => const DizimosScreen(),
              routes: [
                GoRoute(
                  path: 'campanha',
                  name: AppRoutes.selecionarCampanha,
                  builder: (context, state) => const SelecionarCampanhaScreen(),
                ),
                GoRoute(
                  path: 'valor',
                  name: AppRoutes.valorContribuicao,
                  builder: (context, state) => const ValorContribuicaoScreen(),
                ),
                GoRoute(
                  path: 'pix',
                  name: AppRoutes.pagamentoPix,
                  builder: (context, state) => const PagamentoPixScreen(),
                ),
                GoRoute(
                  path: 'confirmacao',
                  name: AppRoutes.confirmacaoPagamento,
                  builder: (context, state) => const ConfirmacaoPagamentoScreen(),
                ),
                GoRoute(
                  path: 'historico',
                  name: AppRoutes.historico,
                  builder: (context, state) => const HistoricoContribuicoesScreen(),
                ),
              ],
            ),
          ],
        ),

        // Aba Perfil
        StatefulShellBranch(
          navigatorKey: _shellNavigatorKeyPerfil,
          routes: [
            GoRoute(
              path: '/perfil',
              name: AppRoutes.perfil,
              builder: (context, state) => const PerfilScreen(),
            ),
          ],
        ),
      ],
    ),
  ],
);
