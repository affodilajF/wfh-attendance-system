import type { Role } from '@/types/auth';
import { roleLabel } from './roleLabel';

export function RoleBadge({ role }: { role: Role }) {
  const tone =
    role === 'HRD' ? 'border-accent/40 bg-accent-tint text-accent' : 'border-orange/40 bg-orange-soft text-orange';

  return (
    <span
      className={`inline-flex items-center rounded-control border px-2 py-0.5 align-middle text-xs font-medium ${tone}`}
    >
      {roleLabel(role)}
    </span>
  );
}
