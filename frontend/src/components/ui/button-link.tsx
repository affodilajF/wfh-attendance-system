import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { buttonBaseClass, buttonVariants, type ButtonVariant } from './button-styles';

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <Link {...props} className={`${buttonBaseClass} ${buttonVariants[variant]} ${className}`} />;
}
