import { DataTable, type Column } from '@/components/common/DataTable';
import { Pagination } from '@/components/common/Pagination';
import { formatHourMinute, formatTableDate } from '@/lib/date';
import type { ApiError } from '@/lib/error';
import type { Paginated } from '@/types/api';
import type { Attendance } from '@/types/attendance';
import type { ReactNode } from 'react';
import { AttendancePhoto } from './AttendancePhoto';

const photoColumn: Column<Attendance> = {
  header: 'Foto',
  className: 'w-px whitespace-nowrap text-right',
  cell: (a) => <AttendancePhoto src={a.photoUrl} />,
};
const employeeColumns: Column<Attendance>[] = [
  { header: 'Nama', cell: (a) => a.employee.name },
  { header: 'Jabatan', cell: (a) => a.employee.position },
  { header: 'Departemen', cell: (a) => a.employee.department },
];

interface AttendanceListProps {
  result?: Paginated<Attendance>;
  loading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  page: number;
  onPageChange: (page: number) => void;
  showEmployee: boolean;
  emptyMessage: string;
  toolbar?: ReactNode;
}

const dateColumn: Column<Attendance> = { header: 'Tanggal', cell: (a) => formatTableDate(a.checkedInAt) };
const timeColumn: Column<Attendance> = { header: 'Jam (WIB)', cell: (a) => formatHourMinute(a.checkedInAt) };

export function AttendanceList({
  result,
  loading,
  error,
  onRetry,
  page,
  onPageChange,
  showEmployee,
  emptyMessage,
  toolbar,
}: AttendanceListProps) {
  const offset = result ? (result.meta.page - 1) * result.meta.limit : 0;
  const numberColumn: Column<Attendance> = {
    header: 'No',
    className: 'w-px px-3! text-center',
    cell: (_row, index) => <span className="tabular-nums text-text-muted">{offset + index + 1}</span>,
  };

  const columns = showEmployee
    ? [numberColumn, dateColumn, timeColumn, ...employeeColumns, photoColumn]
    : [numberColumn, dateColumn, timeColumn, photoColumn];

  const pagination = result && (
    <Pagination page={page} totalPages={result.meta.totalPages} onPageChange={onPageChange} />
  );

  return (
    <div className="space-y-4">
      {(toolbar || pagination) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {toolbar}
          {pagination}
        </div>
      )}
      <div className="overflow-hidden rounded-card border border-accent/40 bg-surface shadow-card">
        <DataTable
          columns={columns}
          rows={result?.data}
          loading={loading}
          error={error}
          onRetry={onRetry}
          emptyMessage={emptyMessage}
          getRowKey={(a) => a.id}
        />
      </div>
    </div>
  );
}
