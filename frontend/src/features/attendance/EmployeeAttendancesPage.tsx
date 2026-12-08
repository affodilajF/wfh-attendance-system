import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Card } from '@/components/ui/card';
import { getEmployee } from '@/features/employee/employee.api';
import { RoleBadge } from '@/features/employee/RoleBadge';
import { usePageParam } from '@/hooks/usePageParam';
import { useQuery } from '@/hooks/useQuery';
import { ErrorCode } from '@/lib/error-codes';
import { isIsoDate } from '@/lib/date';
import { useParams, useSearchParams } from 'react-router-dom';
import { listEmployeeAttendances } from './attendance.api';
import { AttendanceDateFilter } from './components/AttendanceDateFilter';
import { AttendanceList } from './components/AttendanceList';

const PAGE_LIMIT = 15;

export function EmployeeAttendancesPage() {
  const { id = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = usePageParam();
  const profile = useQuery(getEmployee, { id });

  const rawDate = searchParams.get('attendanceDate') ?? '';
  const attendanceDate = isIsoDate(rawDate) ? rawDate : '';
  const history = useQuery(listEmployeeAttendances, {
    employeeId: id,
    page,
    limit: PAGE_LIMIT,
    attendanceDate,
  });

  const applyDate = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set('attendanceDate', value);
    else params.delete('attendanceDate');
    params.delete('page');
    setSearchParams(params);
  };

  const notFound =
    profile.error?.code === ErrorCode.EMPLOYEE_NOT_FOUND || history.error?.code === ErrorCode.EMPLOYEE_NOT_FOUND;
  if (notFound) {
    return <p className="p-6 text-text">Data karyawan tidak ditemukan</p>;
  }

  const employee = profile.data;

  return (
    <>
      <PageHeader
        title={employee?.name ?? 'Riwayat presensi'}
        back={{ to: '/employees', label: 'Kembali ke daftar karyawan' }}
      />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <section aria-labelledby="employee-info" className="space-y-4">
          <SectionHeading id="employee-info" title="Informasi karyawan" />
          <Card>
            {profile.error && !notFound ? (
              <p role="alert" className="text-sm text-danger">
                {profile.error.message}
              </p>
            ) : employee ? (
              <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="space-y-4">
                  <InfoField label="Nama" value={employee.name} />
                  <InfoField label="Email" value={employee.email} />
                </div>
                <div className="space-y-4">
                  <InfoField label="Jabatan" value={employee.position} />
                  <InfoField label="Departemen" value={employee.department} />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-text-muted">Role</dt>
                  <dd className="mt-1">
                    <RoleBadge role={employee.role} />
                  </dd>
                </div>
              </dl>
            ) : (
              <LoadingState label="Memuat informasi karyawan…" />
            )}
          </Card>
        </section>

        <section aria-labelledby="attendance-history">
          <AttendanceList
            result={history.data}
            loading={history.loading}
            error={history.error}
            onRetry={history.reload}
            page={page}
            onPageChange={setPage}
            showEmployee={false}
            emptyMessage={attendanceDate ? 'Tidak ada presensi pada tanggal ini' : 'Belum ada data presensi'}
            toolbar={
              <div className="space-y-4">
                <SectionHeading id="attendance-history" title="Riwayat presensi" />
                <AttendanceDateFilter value={attendanceDate} onChange={applyDate} />
              </div>
            }
          />
        </section>
      </main>
    </>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-text">{value}</dd>
    </div>
  );
}
