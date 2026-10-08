/// Máscaras de digitação de formulário — compartilhadas entre Cadastro e
/// Editar Perfil. Espelha app/src/utils/mascaras.ts.
library;

import 'package:flutter/services.dart';

final _naoDigitos = RegExp(r'\D');

/// Formata dígitos digitados como telefone BR. Ex: "84999999999" → "(84) 99999-9999".
String formatarTelefone(String value) {
  final digits = value.replaceAll(_naoDigitos, '').substring(0, _min(value.replaceAll(_naoDigitos, '').length, 11));
  if (digits.length <= 2) return '($digits';
  if (digits.length <= 7) return '(${digits.substring(0, 2)}) ${digits.substring(2)}';
  return '(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7)}';
}

/// Formata dígitos digitados como data BR. Ex: "22031994" → "22/03/1994".
String formatarDataBR(String value) {
  final digits = value.replaceAll(_naoDigitos, '').substring(0, _min(value.replaceAll(_naoDigitos, '').length, 8));
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return '${digits.substring(0, 2)}/${digits.substring(2)}';
  return '${digits.substring(0, 2)}/${digits.substring(2, 4)}/${digits.substring(4)}';
}

int _min(int a, int b) => a < b ? a : b;

/// Aplica [formatarTelefone] dentro do próprio pipeline de edição do
/// TextField — necessário porque reatribuir `controller.text` de fora
/// (como no React, via onChangeText) perde a sincronia do cursor/IME no
/// Flutter Web. O formatter sempre reposiciona o cursor no fim do texto.
class TelefoneInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final formatted = formatarTelefone(newValue.text);
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}

/// Aplica [formatarDataBR] dentro do pipeline de edição do TextField.
class DataBRInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final formatted = formatarDataBR(newValue.text);
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}
