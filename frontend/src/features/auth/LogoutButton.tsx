import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from './auth.api';
import { useAuthStore } from './auth.store';

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className = '' }: LogoutButtonProps) {
  const navigate = useNavigate();
  const clear = useAuthStore((s) => s.clear);
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    setLoading(true);
    try {
      await logout();
      clear();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Gagal keluar. Coba lagi.');
      setLoading(false);
    }
  };

  return (
    <Button variant="secondary" loading={loading} onClick={onClick} className={`gap-2 ${className}`}>
      {!loading && <LogOut aria-hidden="true" className="h-4 w-4" />}
      Keluar
    </Button>
  );
}
