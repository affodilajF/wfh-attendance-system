import { useAuthStore } from '@/features/auth/auth.store';
import { roleHome } from '@/features/auth/roleHome';
import { Navigate } from 'react-router-dom';
import { RequireAuth } from './RequireAuth';

export function RoleRedirect() {
  return (
    <RequireAuth>
      <HomeRedirect />
    </RequireAuth>
  );
}

function HomeRedirect() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;
  return <Navigate to={roleHome(user.role)} replace />;
}
