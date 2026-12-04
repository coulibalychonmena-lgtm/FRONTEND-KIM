/**
 * Bouton de base. À quoi je sers : zone tactile ≥ 44 px, 4 variantes, état « occupé ».
 * Ce que je ne fais pas : confirmer une action grave (voir SensitiveActionDialog).
 */
import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'quiet';
  isBusy?: boolean;
}

export function Button({ variant = 'secondary', isBusy = false, disabled, type = 'button', className, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`button button--${variant}${className ? ` ${className}` : ''}`}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      {...rest}
    />
  );
}
