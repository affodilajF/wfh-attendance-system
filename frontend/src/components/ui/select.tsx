import { ChevronDown } from 'lucide-react';
import type { SelectHTMLAttributes } from 'react';
import { fieldBaseClass } from './field-styles';

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`block appearance-none pl-3 pr-10 ${fieldBaseClass} disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-text-muted"
      />
    </div>
  );
}
