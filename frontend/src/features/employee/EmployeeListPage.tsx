import { DataTable, type Column } from '@/components/common/DataTable';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { SearchInput } from '@/components/common/SearchInput';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useQuery } from '@/hooks/useQuery';
import { parsePage } from '@/lib/pagination';
import type { Employee } from '@/types/employee';
import { Eye, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CreateEmployeeForm } from './CreateEmployeeForm';
import { listEmployees } from './employee.api';
import { RoleBadge } from './RoleBadge';

const PAGE_LIMIT = 10;

const baseColumns: Column<Employee>[] = [
  {
    header: 'Nama',
    cell: (e) => (
      <div className="min-w-0">
        <p className="font-medium text-text">{e.name}</p>
        <p className="truncate text-xs text-text-muted">{e.email}</p>
      </div>
    ),
  },
  {
    header: 'Jabatan',
    cell: (e) => (
      <div className="min-w-0">
        <p className="text-text">{e.position}</p>
        <p className="text-xs text-text-muted">{e.department}</p>
      </div>
    ),
  },
  {
    header: 'Role',
    className: 'w-px whitespace-nowrap',
    cell: (e) => <RoleBadge role={e.role} />,
  },
  {
    header: 'Aksi',
    className: 'w-px whitespace-nowrap text-right',
    cell: (e) => (
      <div className="flex justify-end gap-1">
        <Link
          to={`/employees/${e.id}/edit`}
          aria-label={`Ubah ${e.name}`}
          title="Ubah"
          className="inline-flex h-8 w-8 items-center justify-center rounded-control text-accent transition hover:bg-accent-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
        </Link>
        <Link
          to={`/employees/${e.id}/attendances`}
          aria-label={`Riwayat presensi ${e.name}`}
          title="Riwayat presensi"
          className="inline-flex h-8 w-8 items-center justify-center rounded-control text-accent transition hover:bg-accent-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Eye aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    ),
  },
];

export function EmployeeListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';

  const { data, error, loading, reload } = useQuery(listEmployees, { page, limit: PAGE_LIMIT, search });
  const [createOpen, setCreateOpen] = useState(false);

  const goToPage = (next: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(next));
    setSearchParams(params);
  };

  const applySearch = (value: string) => setSearchParams(value ? { search: value } : {});

  const offset = data ? (data.meta.page - 1) * data.meta.limit : 0;
  const numberColumn: Column<Employee> = {
    header: 'No',
    className: 'w-px px-3! text-center',
    cell: (_row, index) => <span className="tabular-nums text-text-muted">{offset + index + 1}</span>,
  };
  const columns = [numberColumn, ...baseColumns];

  const onCreated = () => {
    setCreateOpen(false);
    reload();
  };

  return (
    <>
      <PageHeader
        title="Daftar Karyawan"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah karyawan
          </Button>
        }
      />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Tambah karyawan">
          <CreateEmployeeForm onCreated={onCreated} onCancel={() => setCreateOpen(false)} />
        </Dialog>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchInput
              id="search"
              label="Cari nama atau email"
              initialValue={search}
              onDebouncedChange={applySearch}
              placeholder="Cari nama atau email…"
            />

            {data && <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={goToPage} />}
          </div>

          <div className="overflow-hidden rounded-card border border-accent/40 bg-surface shadow-card">
            <DataTable
              columns={columns}
              rows={data?.data}
              loading={loading}
              error={error}
              onRetry={reload}
              emptyMessage={search ? 'Karyawan tidak ditemukan' : 'Belum ada karyawan'}
              getRowKey={(e) => e.id}
            />
          </div>
        </div>
      </main>
    </>
  );
}
