import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';

import { cn } from '@lib/utils';

/**
 * Botão base do painel — padrão shadcn/ui (cva + Slot), usando os tokens
 * de cor do Design System (`accent-olive` como ação primária, ver
 * src/index.css). Todo botão do painel deve partir daqui.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-olive focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        primary: 'bg-accent-olive text-white hover:opacity-90',
        secondary: 'bg-surface-card text-text-primary border border-border hover:bg-icon-bg',
        ghost: 'text-text-primary hover:bg-icon-bg',
        destructive: 'bg-accent-notification text-white hover:opacity-90',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-10 px-4',
        lg: 'h-11 px-6',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    );
  },
);
Button.displayName = 'Button';
