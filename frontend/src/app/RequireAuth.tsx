import { LoadingState } from '@/components/common/LoadingState';
import { useAuthStore } from '@/features/auth/auth.store';
import { roleHome } from '@/features/auth/roleHome';
import type { Role } from '@/types/auth';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface Props {
  roles?: Role[];
  children: ReactNode;
}

export function RequireAuth({ roles, children }: Props) {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  if (status === 'checking') {
    return <LoadingState label="Memeriksa sesi…" fullScreen />;
  }
  if (status === 'guest' || !user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return <>{children}</>;
}
