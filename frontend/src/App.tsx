import { AppRoutes } from '@/app/AppRoutes';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { useAuthStore } from '@/features/auth/auth.store';
import { useBootstrapSession } from '@/features/auth/useBootstrapSession';
import { setApiHandlers } from '@/lib/axios';
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster, toast } from 'sonner';

export default function App() {
  useBootstrapSession();

  useEffect(() => {
    setApiHandlers({
      onUnauthorized: () => {
        useAuthStore.getState().clear();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?reason=expired';
        }
      },
      onForbidden: (message) => toast.error(message),
    });
  }, []);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
      <Toaster richColors position="top-center" />
    </BrowserRouter>
  );
}
