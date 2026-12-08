import type { ComponentProps } from 'react';
import { fieldBaseClass } from './field-styles';

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return (
    <input
      {...props}
      className={`block px-3 ${fieldBaseClass} read-only:cursor-default read-only:bg-surface-muted read-only:text-text-muted read-only:hover:border-hairline read-only:focus:border-hairline read-only:focus:ring-0 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-muted disabled:hover:border-hairline ${className}`}
    />
  );
}
