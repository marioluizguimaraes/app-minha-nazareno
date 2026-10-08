import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Espelha app/src/services/usuarioService.ts.
///
/// Camada de acesso aos dados do usuário. Hoje lê do JSON local; quando o
/// backend existir, troca-se apenas o **interior** de cada método por uma
/// chamada HTTP (ApiClient) — nenhuma tela precisa ser alterada.
class Usuario {
  const Usuario({
    required this.id,
    required this.nome,
    required this.email,
    required this.telefone,
    required this.fotoUrl,
    required this.dataNascimento,
    required this.dataCadastro,
    required this.telefoneVerificado,
    required this.biometriaAtiva,
  });

  factory Usuario.fromJson(Map<String, dynamic> json) => Usuario(
        id: json['id'] as String,
        nome: json['nome'] as String,
        email: json['email'] as String,
        telefone: json['telefone'] as String,
        fotoUrl: json['fotoUrl'] as String?,
        dataNascimento: json['dataNascimento'] as String,
        dataCadastro: json['dataCadastro'] as String,
        telefoneVerificado: json['telefoneVerificado'] as bool,
        biometriaAtiva: json['biometriaAtiva'] as bool,
      );

  final String id;
  final String nome;
  final String email;
  final String telefone;
  final String? fotoUrl;

  /// ISO 8601.
  final String dataNascimento;

  /// ISO 8601.
  final String dataCadastro;
  final bool telefoneVerificado;
  final bool biometriaAtiva;

  Usuario copyWith({
    String? nome,
    String? email,
    String? telefone,
    String? dataNascimento,
    bool? telefoneVerificado,
    bool? biometriaAtiva,
  }) {
    return Usuario(
      id: id,
      nome: nome ?? this.nome,
      email: email ?? this.email,
      telefone: telefone ?? this.telefone,
      fotoUrl: fotoUrl,
      dataNascimento: dataNascimento ?? this.dataNascimento,
      dataCadastro: dataCadastro,
      telefoneVerificado: telefoneVerificado ?? this.telefoneVerificado,
      biometriaAtiva: biometriaAtiva ?? this.biometriaAtiva,
    );
  }
}

/// Dados coletados na Etapa 1 do cadastro (RF-010).
class NovoUsuario {
  const NovoUsuario({
    required this.nome,
    required this.email,
    required this.telefone,
    required this.senha,
  });

  final String nome;
  final String email;
  final String telefone;
  final String senha;
}

/// Dados editáveis no formulário de Editar Perfil (RF-090).
class DadosEditaveisUsuario {
  const DadosEditaveisUsuario({
    required this.nome,
    required this.email,
    required this.telefone,
    required this.dataNascimento,
  });

  final String nome;
  final String email;
  final String telefone;
  final String dataNascimento;
}

/// Janela de reenvio do código OTP, em segundos (RF-013a).
const segundosParaReenvio = 45;

/// Latência artificial para que as telas exerçam seus estados de carregamento.
const _latenciaSimulada = Duration(milliseconds: 600);

class UsuarioService {
  Usuario? _usuarioAtual;
  Usuario? _usuarioMock;

  Future<Usuario> _mock() async {
    if (_usuarioMock != null) return _usuarioMock!;
    final raw = await rootBundle.loadString('assets/mocks/usuario.json');
    _usuarioMock = Usuario.fromJson(json.decode(raw) as Map<String, dynamic>);
    return _usuarioMock!;
  }

  Future<Usuario> _atual() async => _usuarioAtual ??= await _mock();

  /// Cadastro com nome, e-mail, telefone e senha (RF-010).
  Future<Usuario> criarUsuario(NovoUsuario dados) async {
    await Future.delayed(_latenciaSimulada);
    final atual = await _atual();
    // A senha não faz parte da entidade retornada — seria enviada e descartada.
    _usuarioAtual = atual.copyWith(
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
      telefoneVerificado: false,
    );
    return _usuarioAtual!;
  }

  /// Envio (e reenvio) do código OTP via SMS/WhatsApp (RF-013a).
  Future<int> enviarCodigoVerificacao(String telefone) async {
    await Future.delayed(_latenciaSimulada);
    return segundosParaReenvio;
  }

  /// Verificação do código OTP (RF-013a). Sem backend, qualquer código de
  /// 6 dígitos é aceito.
  Future<Usuario> verificarCodigo(String telefone, String codigo) async {
    await Future.delayed(_latenciaSimulada);
    final digitos = codigo.replaceAll(RegExp(r'\D'), '');
    if (digitos.length != 6) {
      throw Exception('Código inválido. Confira os 6 dígitos e tente novamente.');
    }
    final atual = await _atual();
    _usuarioAtual = atual.copyWith(telefone: telefone, telefoneVerificado: true);
    return _usuarioAtual!;
  }

  /// Preferência de login por biometria (RF-013b).
  Future<Usuario> salvarPreferenciaBiometria(bool ativa) async {
    await Future.delayed(_latenciaSimulada);
    final atual = await _atual();
    _usuarioAtual = atual.copyWith(biometriaAtiva: ativa);
    return _usuarioAtual!;
  }

  /// Autenticação via e-mail/senha (RF-011). Sem backend, qualquer par
  /// preenchido é aceito.
  Future<Usuario> autenticar(String email, String senha) async {
    await Future.delayed(_latenciaSimulada);
    if (!email.contains('@') || senha.length < 4) {
      throw Exception('E-mail ou senha inválidos.');
    }
    final atual = await _atual();
    _usuarioAtual = atual.copyWith(email: email);
    return _usuarioAtual!;
  }

  /// Login social Google/Apple (RF-011).
  Future<Usuario> autenticarComProvedor(String provedor) async {
    await Future.delayed(_latenciaSimulada);
    return _atual();
  }

  /// Fluxo de "esqueci minha senha" via e-mail/SMS (RF-012).
  Future<void> solicitarRecuperacaoSenha(String email) async {
    await Future.delayed(_latenciaSimulada);
    if (!email.contains('@')) {
      throw Exception('Informe um e-mail válido para receber o link de recuperação.');
    }
  }

  /// Usuário autenticado no momento — consumido pela Home e pelo Perfil.
  Future<Usuario> getUsuario() async {
    await Future.delayed(_latenciaSimulada);
    return _atual();
  }

  /// Atualização de dados pessoais (RF-090).
  Future<Usuario> atualizarUsuario(DadosEditaveisUsuario dados) async {
    await Future.delayed(_latenciaSimulada);
    if (dados.nome.trim().isEmpty) {
      throw Exception('Informe seu nome completo.');
    }
    if (!dados.email.contains('@')) {
      throw Exception('Informe um e-mail válido.');
    }
    final atual = await _atual();
    _usuarioAtual = atual.copyWith(
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
      dataNascimento: dados.dataNascimento,
    );
    return _usuarioAtual!;
  }

  /// Logout (RF-094). Quando houver backend, é aqui que o token sai do
  /// SecureStorage e a sessão é invalidada no servidor.
  Future<void> sair() async {
    await Future.delayed(_latenciaSimulada);
    _usuarioAtual = await _mock();
  }
}

/// Instância única, viva durante toda a sessão do app.
final usuarioServiceProvider = Provider<UsuarioService>((ref) => UsuarioService());
