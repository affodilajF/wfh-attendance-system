import { PageHeader } from '@/components/common/PageHeader';
import { usePageParam } from '@/hooks/usePageParam';
import { useQuery } from '@/hooks/useQuery';
import { isIsoDate } from '@/lib/date';
import { useSearchParams } from 'react-router-dom';
import { listAttendances } from './attendance.api';
import { AttendanceDateFilter } from './components/AttendanceDateFilter';
import { AttendanceList } from './components/AttendanceList';

const PAGE_LIMIT = 15;

export function MonitoringPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = usePageParam();

  const rawDate = searchParams.get('attendanceDate') ?? '';
  const attendanceDate = isIsoDate(rawDate) ? rawDate : '';

  const { data, error, loading, reload } = useQuery(listAttendances, {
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

  return (
    <>
      <PageHeader title="Rekap Kehadiran" />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <AttendanceList
          result={data}
          loading={loading}
          error={error}
          onRetry={reload}
          page={page}
          onPageChange={setPage}
          showEmployee
          emptyMessage={attendanceDate ? 'Tidak ada presensi pada tanggal ini' : 'Belum ada data presensi'}
          toolbar={<AttendanceDateFilter value={attendanceDate} onChange={applyDate} />}
        />
      </main>
    </>
  );
}
