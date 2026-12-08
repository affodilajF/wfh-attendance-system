import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/features/auth/auth.store';
import { useQuery } from '@/hooks/useQuery';
import { History } from 'lucide-react';
import { CheckInForm } from './CheckInForm';
import { listEmployeeAttendances } from './attendance.api';
import { todaysCheckedInAt } from './checkin-status';
import { AttendanceCard } from './components/AttendanceCard';
import { AttendancePhoto } from './components/AttendancePhoto';

export function CheckInPage() {
  const user = useAuthStore((s) => s.user);
  const { data, error, loading, reload } = useQuery(listEmployeeAttendances, {
    employeeId: user?.id ?? '',
    page: 1,
    limit: 1,
  });

  if (!user) return null;

  const latest = data?.data[0];
  const checkedInAt = todaysCheckedInAt(latest, loading);

  return (
    <>
      <PageHeader
        title="Presensi"
        actions={
          <ButtonLink to="/attendance/history" variant="secondary">
            <History aria-hidden="true" className="h-4 w-4" />
            Riwayat presensi
          </ButtonLink>
        }
      />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        {error ? (
          <Card className="space-y-3">
            <p role="alert" className="text-sm text-danger">
              {error.message}
            </p>
            <Button variant="secondary" onClick={reload}>
              Coba lagi
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            <AttendanceCard checkedInAt={checkedInAt} />
            {checkedInAt && latest && (
              <Card className="space-y-5">
                <SectionHeading title="Bukti presensi hari ini" description="Foto yang kamu kirim saat presensi." />
                <AttendancePhoto src={latest.photoUrl} size="lg" />
              </Card>
            )}
            {checkedInAt === null && (
              <Card className="space-y-5">
                <SectionHeading
                  title="Foto presensi"
                  description="Ambil atau pilih foto sebagai bukti kehadiran, lalu kirim."
                />
                <CheckInForm onDone={reload} />
              </Card>
            )}
          </div>
        )}
      </main>
    </>
  );
}
