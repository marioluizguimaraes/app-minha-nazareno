/// Conteúdo estático das telas institucionais do Perfil (RF-093).
///
/// Diferente das entidades do app (eventos, avisos, ministérios...), este
/// texto não vem de um recurso de API — é conteúdo fixo distribuído junto
/// com o próprio app, como em qualquer produto. Espelha
/// app/src/constants/conteudoInstitucional.ts.
library;

class SecaoInstitucional {
  const SecaoInstitucional(this.titulo, this.texto);

  final String titulo;
  final String texto;
}

const termosDeUso = (
  atualizadoEm: '01 de Agosto de 2026',
  secoes: [
    SecaoInstitucional(
      '1. Aceitação dos termos',
      'Ao criar uma conta e utilizar o app Minha Nazareno, você concorda com estes Termos de Uso e '
          'com a nossa Política de Privacidade. Caso não concorde com algum ponto, pedimos que não '
          'utilize o aplicativo.',
    ),
    SecaoInstitucional(
      '2. Cadastro e conta',
      'Você é responsável por manter a confidencialidade dos seus dados de acesso e por todas as '
          'atividades realizadas na sua conta. Informe dados verdadeiros, completos e atualizados no '
          'cadastro.',
    ),
    SecaoInstitucional(
      '3. Uso do aplicativo',
      'O app é destinado a membros, voluntários e visitantes da igreja para acompanhar agenda, '
          'conteúdos, contribuições e ministérios. É proibido utilizar o app para fins ilícitos ou que '
          'violem direitos de terceiros.',
    ),
    SecaoInstitucional(
      '4. Contribuições financeiras',
      'Dízimos, ofertas e contribuições a campanhas são voluntários. Os comprovantes gerados no app '
          'têm caráter informativo; em caso de divergência, procure a secretaria da igreja.',
    ),
    SecaoInstitucional(
      '5. Alterações destes termos',
      'Podemos atualizar estes Termos de Uso periodicamente. Alterações relevantes serão comunicadas '
          'dentro do próprio app.',
    ),
  ],
);

const politicaDePrivacidade = (
  atualizadoEm: '01 de Agosto de 2026',
  secoes: [
    SecaoInstitucional(
      '1. Dados que coletamos',
      'Coletamos os dados que você fornece no cadastro (nome, e-mail, telefone, data de nascimento) '
          'e os dados gerados pelo uso do app, como presença em eventos, participação em grupos e '
          'ministérios, e histórico de contribuições.',
    ),
    SecaoInstitucional(
      '2. Como usamos seus dados',
      'Usamos seus dados para viabilizar as funcionalidades do app — confirmar presença em eventos, '
          'gerenciar sua participação em pequenos grupos e ministérios, emitir comprovantes de '
          'contribuição e enviar notificações relevantes.',
    ),
    SecaoInstitucional(
      '3. Compartilhamento',
      'Seus dados não são vendidos a terceiros. Líderes de ministérios e pequenos grupos têm acesso '
          'apenas aos dados necessários para gerenciar sua equipe (nome, contato e escalas).',
    ),
    SecaoInstitucional(
      '4. Segurança',
      'Adotamos medidas técnicas razoáveis para proteger seus dados contra acesso não autorizado, '
          'incluindo autenticação biométrica opcional no login.',
    ),
    SecaoInstitucional(
      '5. Seus direitos',
      'Você pode revisar e atualizar seus dados pessoais em "Editar Perfil" a qualquer momento, e '
          'solicitar a exclusão da sua conta procurando a secretaria da igreja.',
    ),
  ],
);

const sobreApp = (
  versao: 'v1.0.0',
  descricao:
      'O Minha Nazareno é o app oficial da igreja para acompanhar a agenda de eventos, participar '
      'de pequenos grupos e ministérios, acessar conteúdos de estudo e pregações, e contribuir com '
      'dízimos e ofertas — tudo em um só lugar.',
  destaques: [
    'Agenda de eventos e cultos, com confirmação de presença',
    'Pequenos Grupos e Ministérios (Servir), com inscrição e escalação',
    'Estudos Bíblicos: devocionais, séries e pregações',
    'Dízimos e Ofertas via Pix, com histórico e comprovantes',
    'Notificações personalizáveis por categoria e canal',
  ],
);
