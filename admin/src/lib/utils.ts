import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combina classes condicionais (clsx) e resolve conflitos de utilitários
 * Tailwind (tailwind-merge) — helper padrão usado pelos componentes
 * shadcn/ui e por qualquer componente próprio deste projeto.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
