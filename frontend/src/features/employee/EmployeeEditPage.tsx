import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useQuery } from '@/hooks/useQuery';
import { ErrorCode } from '@/lib/error-codes';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { EditEmployeeForm } from './EditEmployeeForm';
import { getEmployee } from './employee.api';
import { ResetPasswordDialog } from './ResetPasswordDialog';

export function EmployeeEditPage() {
  const { id = '' } = useParams();
  const { data: employee, error, loading, reload } = useQuery(getEmployee, { id });
  const [resetOpen, setResetOpen] = useState(false);

  if (loading) {
    return <LoadingState />;
  }
  if (error?.code === ErrorCode.EMPLOYEE_NOT_FOUND) {
    return <p className="p-6 text-text">Data karyawan tidak ditemukan</p>;
  }
  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
        <Button variant="secondary" onClick={reload}>
          Coba lagi
        </Button>
      </div>
    );
  }
  if (!employee) return null;

  return (
    <>
      <PageHeader title="Ubah karyawan" back={{ to: '/employees', label: 'Kembali ke daftar karyawan' }} />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <EditEmployeeForm employee={employee} />
        </Card>

        {employee.role === 'EMPLOYEE' && (
          <Card>
            <SectionHeading
              className="mb-4"
              title="Password"
              description="Reset password akun karyawan. Password baru diketik sendiri lalu diberikan langsung ke karyawan."
            />
            <Button variant="secondary" onClick={() => setResetOpen(true)}>
              Reset password
            </Button>
            <ResetPasswordDialog employee={employee} open={resetOpen} onClose={() => setResetOpen(false)} />
          </Card>
        )}
      </main>
    </>
  );
}
