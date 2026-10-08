import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/colors.dart';
import '../../core/constants/spacing.dart';
import '../../core/router/app_router.dart';
import '../../services/avisos_service.dart';
import '../../services/eventos_service.dart';
import '../../services/notificacoes_service.dart';
import '../../services/usuario_service.dart';
import '../../services/versiculos_service.dart';
import '../../widgets/aviso_item.dart';
import '../../widgets/evento_card.dart';
import '../../widgets/palavra_do_dia_carrossel.dart';

const _paddingTela = AppSpacing.xl;

class _AcessoRapido {
  const _AcessoRapido(this.chave, this.label, this.icone, {this.desabilitado = false});

  final String chave;
  final String label;
  final IconData icone;
  final bool desabilitado;
}

/// Grade de 5 acessos rápidos (RF-004).
const _acessosRapidos = [
  _AcessoRapido('agenda', 'Agenda', Icons.calendar_today_outlined),
  _AcessoRapido('grupos', 'Pequenos\nGrupos', Icons.people_outline),
  _AcessoRapido('dizimos', 'Dízimos e\nOfertas', Icons.favorite_outline),
  _AcessoRapido('estudos', 'Estudos\nBíblicos', Icons.menu_book_outlined),
  // RF-061: sem transmissão ativa, o atalho fica visível porém desabilitado.
  _AcessoRapido('aoVivo', 'Ao Vivo', Icons.play_circle_outline, desabilitado: true),
];

/// Início / Home (RF-001 a RF-007). Espelha app/src/screens/HomeScreen.tsx.
class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  Usuario? _usuario;
  List<Versiculo> _versiculos = [];
  List<Evento> _eventos = [];
  List<Aviso> _avisos = [];
  int _naoLidas = 0;
  bool _carregando = true;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final resultados = await Future.wait([
      ref.read(usuarioServiceProvider).getUsuario(),
      ref.read(versiculosServiceProvider).getPalavraDoDia(),
      ref.read(eventosServiceProvider).getProximosEventos(5),
      ref.read(avisosServiceProvider).getAvisosRecentes(limite: 5),
      ref.read(notificacoesServiceProvider).getQuantidadeNaoLidas(),
    ]);

    if (!mounted) return;
    setState(() {
      _usuario = resultados[0] as Usuario;
      _versiculos = resultados[1] as List<Versiculo>;
      _eventos = resultados[2] as List<Evento>;
      _avisos = resultados[3] as List<Aviso>;
      _naoLidas = resultados[4] as int;
      _carregando = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_carregando) {
      return const Scaffold(
        backgroundColor: AppColors.bgPrimary,
        body: Center(child: CircularProgressIndicator(color: AppColors.accentOlive)),
      );
    }

    final primeiroNome = _usuario?.nome.split(' ').first ?? '';

    return Scaffold(
      backgroundColor: AppColors.bgPrimary,
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.accentOlive,
          onRefresh: _carregar,
          child: ListView(
            padding: const EdgeInsets.symmetric(horizontal: _paddingTela),
            children: [
              const SizedBox(height: AppSpacing.lg),
              // Saudação personalizada (RF-001) + sino com contador (RF-002)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Olá, $primeiroNome! 👋',
                          style: const TextStyle(
                            fontSize: AppFontSize.xxl + 2,
                            fontWeight: AppFontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: AppSpacing.xs),
                        const Text(
                          'Que bom ter você aqui!',
                          style: TextStyle(fontSize: AppFontSize.md, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: () => context.goNamed(AppRoutes.notificacoesLista),
                    icon: Badge(
                      label: Text('$_naoLidas'),
                      isLabelVisible: _naoLidas > 0,
                      backgroundColor: AppColors.accentNotification,
                      child: const Icon(
                        Icons.notifications_outlined,
                        size: 28,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              PalavraDoDiaCarrossel(versiculos: _versiculos),
              const SizedBox(height: AppSpacing.xl),
              Container(
                padding: const EdgeInsets.symmetric(
                  vertical: AppSpacing.xl,
                  horizontal: AppSpacing.md,
                ),
                decoration: BoxDecoration(
                  color: AppColors.surfaceCard,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.06),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    for (final acesso in _acessosRapidos)
                      Expanded(child: _AcessoRapidoItem(acesso: acesso)),
                  ],
                ),
              ),
              _SectionHeader(
                titulo: 'Próximos Eventos',
                onVerTodos: () => context.goNamed(AppRoutes.agendaLista),
              ),
              SizedBox(
                height: 250,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: _eventos.length,
                  separatorBuilder: (context, index) => const SizedBox(width: AppSpacing.lg),
                  itemBuilder: (context, index) {
                    final evento = _eventos[index];
                    return EventoCard(
                      evento: evento,
                      onPressed: () => context.pushNamed(
                        AppRoutes.eventoDetalhe,
                        pathParameters: {'eventoId': evento.id},
                      ),
                    );
                  },
                ),
              ),
              _SectionHeader(
                titulo: 'Avisos',
                onVerTodos: () => context.goNamed(AppRoutes.avisosLista),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
                decoration: BoxDecoration(
                  color: AppColors.surfaceCard,
                  borderRadius: BorderRadius.circular(AppRadius.xl),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.06),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    for (var i = 0; i < _avisos.length; i++)
                      AvisoItem(
                        aviso: _avisos[i],
                        ultimo: i == _avisos.length - 1,
                        onPressed: () => context.pushNamed(
                          AppRoutes.avisoDetalhe,
                          pathParameters: {'avisoId': _avisos[i].id},
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.xl),
            ],
          ),
        ),
      ),
    );
  }
}

class _AcessoRapidoItem extends StatelessWidget {
  const _AcessoRapidoItem({required this.acesso});

  final _AcessoRapido acesso;

  void _onTap(BuildContext context) {
    if (acesso.desabilitado) return;
    switch (acesso.chave) {
      case 'agenda':
        context.goNamed(AppRoutes.agendaLista);
      case 'grupos':
        context.goNamed(AppRoutes.gruposLista);
      case 'dizimos':
        context.go('/dizimos');
      case 'estudos':
        context.go('/conteudos');
    }
  }

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: acesso.desabilitado ? null : () => _onTap(context),
      child: Column(
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: acesso.desabilitado ? AppColors.divider : AppColors.iconBg,
              shape: BoxShape.circle,
            ),
            alignment: Alignment.center,
            child: Icon(
              acesso.icone,
              size: 24,
              color: acesso.desabilitado ? AppColors.textSecondary : AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          Text(
            acesso.label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: AppFontSize.xs,
              height: 16 / 12,
              color: acesso.desabilitado ? AppColors.textSecondary : AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader({required this.titulo, required this.onVerTodos});

  final String titulo;
  final VoidCallback onVerTodos;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            titulo,
            style: const TextStyle(
              fontSize: AppFontSize.xl,
              fontWeight: AppFontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          TextButton(
            onPressed: onVerTodos,
            child: Row(
              children: const [
                Text(
                  'Ver todos',
                  style: TextStyle(
                    fontSize: AppFontSize.sm,
                    fontWeight: AppFontWeight.semibold,
                    color: AppColors.accentOlive,
                  ),
                ),
                SizedBox(width: AppSpacing.xs),
                Icon(Icons.chevron_right, size: 16, color: AppColors.accentOlive),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
