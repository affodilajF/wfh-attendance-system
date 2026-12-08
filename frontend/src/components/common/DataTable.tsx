import { Button } from '@/components/ui/button';
import { Table } from '@/components/ui/table';
import type { ApiError } from '@/lib/error';
import { CircleAlert, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { LoadingState } from './LoadingState';

export interface Column<T> {
  header: string;
  cell: (row: T, index: number) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows?: T[];
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  emptyMessage: string;
  getRowKey: (row: T) => string;
}

export function DataTable<T>({ columns, rows, loading, error, onRetry, emptyMessage, getRowKey }: DataTableProps<T>) {
  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
        <CircleAlert aria-hidden="true" className="h-6 w-6 text-danger" />
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
        <Button variant="secondary" onClick={onRetry}>
          Coba lagi
        </Button>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-muted text-text-muted"
        >
          <Inbox className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-text">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <Table>
      <thead className="bg-accent/15">
        <tr>
          {columns.map((column) => (
            <th
              key={column.header}
              scope="col"
              className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-text ${column.className ?? ''}`}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border bg-surface">
        {rows.map((row, rowIndex) => (
          <tr key={getRowKey(row)} className="transition hover:bg-surface-muted">
            {columns.map((column) => (
              <td key={column.header} className={`px-4 py-3.5 text-sm text-text ${column.className ?? ''}`}>
                {column.cell(row, rowIndex)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
