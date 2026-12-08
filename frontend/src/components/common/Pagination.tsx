import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const iconButtonClass =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/60 bg-surface text-text transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages === 0) return null;

  return (
    <nav aria-label="Navigasi halaman" className="ml-auto flex items-center justify-end gap-2 text-sm text-text-muted">
      <span className="mr-2 tabular-nums">
        Halaman {page} dari {totalPages}
      </span>
      <button
        type="button"
        aria-label="Halaman sebelumnya"
        className={iconButtonClass}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Halaman berikutnya"
        className={iconButtonClass}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </nav>
  );
}
