import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  description?: string;
  back?: { to: string; label: string };
  actions?: ReactNode;
}


export function PageHeader({ title, description, back, actions }: PageHeaderProps) {
  return (
    <header className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div className="space-y-4 border-b border-border pb-6">
        {back && (
          <Link to={back.to} className="inline-flex text-sm font-medium text-text-muted hover:text-text">
            ← {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{title}</h1>
            {description && <p className="max-w-2xl text-base leading-relaxed text-text-muted">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      </div>
    </header>
  );
}
