import type { HTMLAttributes } from 'react';

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`rounded-card border border-accent/40 bg-surface p-5 shadow-card sm:p-6 ${className}`} />
  );
}
