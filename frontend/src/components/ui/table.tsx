import type { TableHTMLAttributes } from 'react';

export function Table({ className = '', ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto">
      <table {...props} className={`min-w-full divide-y divide-border text-sm ${className}`} />
    </div>
  );
}
