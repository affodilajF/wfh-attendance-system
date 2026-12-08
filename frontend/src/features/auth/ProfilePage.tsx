import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Card } from '@/components/ui/card';
import { RoleBadge } from '@/features/employee/RoleBadge';
import { TriangleAlert } from 'lucide-react';
import { useAuthStore } from './auth.store';
import { ChangePasswordForm } from './ChangePasswordForm';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  return (
    <>
      <PageHeader title="Profil Saya" />

      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="min-w-0 space-y-5">
              <ProfileField label="Nama" value={user.name} />
              <ProfileField label="Email" value={user.email} />
            </div>
            <div className="min-w-0 space-y-5">
              <ProfileField label="Jabatan" value={user.position} />
              <ProfileField label="Departemen" value={user.department} />
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-text-muted">Role</dt>
              <dd className="mt-1">
                <RoleBadge role={user.role} />
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          {!user.isPasswordChanged && (
            <p
              role="status"
              className="mb-5 flex items-start gap-2 rounded-control bg-warning-soft p-3 text-sm text-warning"
            >
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Kamu masih menggunakan password default. Segera ganti password agar akun lebih aman.</span>
            </p>
          )}
          <SectionHeading
            className="mb-5"
            title="Ganti password"
            description="Password baru minimal 8 karakter dan harus berbeda dari password lama."
          />
          <ChangePasswordForm />
        </Card>
      </main>
    </>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-text" title={value}>
        {value}
      </dd>
    </div>
  );
}
