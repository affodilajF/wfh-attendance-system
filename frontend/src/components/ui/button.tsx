import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { buttonBaseClass, buttonVariants, type ButtonVariant } from './button-styles';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonBaseClass} ${buttonVariants[variant]} ${className}`}
    >
      {loading && <LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />}
      {children}
    </button>
  );
}
