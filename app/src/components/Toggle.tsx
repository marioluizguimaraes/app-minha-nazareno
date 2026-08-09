import { Switch, Platform } from 'react-native';
import { colors } from '@constants/index';

interface ToggleProps {
  value: boolean;
  onValueChange: (valor: boolean) => void;
  disabled?: boolean;
}

/**
 * Interruptor on/off do Design System — usado nas Preferências de
 * Notificação (RF-073). Envolve o `Switch` nativo apenas para centralizar
 * as cores do tema num único lugar, em vez de repeti-las em cada tela.
 */
export function Toggle({ value, onValueChange, disabled = false }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: colors.stepInactive, true: colors.accentOlive }}
      thumbColor={colors.white}
      ios_backgroundColor={colors.stepInactive}
      // Levemente menor no Android, onde o Switch nativo é maior que no iOS.
      style={Platform.OS === 'android' ? { transform: [{ scale: 0.9 }] } : undefined}
    />
  );
}
