import employeeIcon from '@/assets/file.svg';
import hrdIcon from '@/assets/file2.svg';
import { useAuthStore } from '@/features/auth/auth.store';
import { LogoutButton } from '@/features/auth/LogoutButton';
import type { Role } from '@/types/auth';
import type { LucideIcon } from 'lucide-react';
import { ClipboardCheck, History, LayoutDashboard, UserRound, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';

interface MenuItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end: boolean;
}

const MENU: Record<Role, MenuItem[]> = {
  EMPLOYEE: [
    { to: '/attendance', label: 'Presensi', icon: ClipboardCheck, end: true },
    { to: '/attendance/history', label: 'Riwayat', icon: History, end: true },
    { to: '/profile', label: 'Profil', icon: UserRound, end: true },
  ],
  HRD: [
    { to: '/monitoring', label: 'Kehadiran', icon: LayoutDashboard, end: true },
    { to: '/employees', label: 'Karyawan', icon: Users, end: false },
    { to: '/profile', label: 'Profil', icon: UserRound, end: true },
  ],
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const roleLabel = user.role === 'HRD' ? 'HRD' : 'Karyawan';

  return (
    <aside className="mx-3 flex flex-col rounded-xl border border-border bg-surface shadow-ring md:fixed md:inset-y-4 md:left-4 md:z-30 md:mx-0 md:w-72">
      <div className="flex items-center gap-3 px-4 py-3 md:px-5 md:pt-5 md:pb-4">
        <img
          src={user.role === 'EMPLOYEE' ? employeeIcon : hrdIcon}
          alt=""
          aria-hidden="true"
          className="h-10 w-10 shrink-0"
        />
        <div className="leading-tight">
          <p className="text-lg font-semibold tracking-tight text-text">Attendance System</p>
        </div>
      </div>

      <nav
        aria-label="Menu utama"
        className="flex gap-1 overflow-x-auto px-4 pb-3 text-base md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto md:px-3 md:py-2"
      >
        {MENU[user.role].map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 rounded-control px-3 py-2.5 transition ${
                isActive
                  ? 'bg-primary-soft font-medium text-text'
                  : 'text-text-muted hover:bg-surface-muted hover:text-text'
              }`
            }
          >
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span className="whitespace-nowrap">{label}</span>
          </NavLink>
        ))}
      </nav>

      <p className="px-4 pb-3 pt-2 text-xs text-text-subtle md:mt-auto md:px-5">Semua waktu dalam WIB (UTC+7)</p>

      <div className="flex items-center gap-3 border-t border-border px-4 py-3 md:flex-col md:items-stretch md:px-4 md:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 md:flex-none">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-tint text-sm font-semibold text-accent"
          >
            {initials(user.name)}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-medium text-text">{user.name}</p>
            <p className="text-sm text-text-muted">{roleLabel}</p>
          </div>
        </div>
        <LogoutButton className="text-base! md:w-full" />
      </div>
    </aside>
  );
}
