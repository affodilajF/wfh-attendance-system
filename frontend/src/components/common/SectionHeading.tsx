import type { ReactNode } from 'react';

interface SectionHeadingProps {
  title: string;
  description?: string;
  id?: string;
  actions?: ReactNode;
  className?: string;
}

export function SectionHeading({ title, description, id, actions, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0 space-y-1">
        <h2 id={id} className="text-lg font-semibold tracking-tight text-text">
          {title}
        </h2>
        {description && <p className="text-sm leading-relaxed text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
