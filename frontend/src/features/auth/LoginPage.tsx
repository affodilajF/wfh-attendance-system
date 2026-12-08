import loginIllustration from '@/assets/login-illustration.svg';
import { LoadingState } from '@/components/common/LoadingState';
import { Clock, TriangleAlert } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from './auth.store';
import { LoginForm } from './LoginForm';
import { roleHome } from './roleHome';

const GLASS = 'rounded-frame border border-white/60 bg-surface/50 shadow-ring backdrop-blur-xl';

export function LoginPage() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const [params] = useSearchParams();

  if (status === 'checking') {
    return <LoadingState label="Memeriksa sesi…" fullScreen />;
  }
  if (status === 'authenticated' && user) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-accent-tint via-surface to-primary-soft p-4 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-accent/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-[28rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-accent/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-16 h-64 w-64 rounded-full bg-accent/15 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-16 h-3 w-3 rounded-full bg-primary/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-24 top-24 h-2 w-2 rounded-full bg-accent/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 right-1/3 h-4 w-4 rounded-full bg-primary/30"
      />
      <div className="relative w-full max-w-5xl rounded-frame border border-white/60 bg-linear-to-br from-white/50 via-white/20 to-accent-bright/20 p-3 shadow-glass ring-1 ring-inset ring-white/40 backdrop-blur-2xl">
        <div className={`${GLASS} flex flex-col gap-8 bg-surface/30 p-8 sm:p-10 md:flex-row md:items-center md:gap-10`}>
          <div className="flex justify-center md:flex-1">
            <img src={loginIllustration} alt="" aria-hidden="true" className="h-auto w-full max-w-sm md:max-w-md" />
          </div>

          <div className="flex w-full flex-col gap-6 md:flex-1">
            <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-control bg-primary text-on-primary md:hidden"
              >
                <Clock className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-text">Sign In</h1>
                <p className="mt-1 text-sm text-text-muted">WFH Attendance System</p>
              </div>
            </div>

            {params.get('reason') === 'expired' && (
              <p
                role="status"
                className="flex items-start gap-2 rounded-control bg-warning-soft p-3 text-sm text-warning"
              >
                <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Sesi login berakhir, silakan login kembali</span>
              </p>
            )}

            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
