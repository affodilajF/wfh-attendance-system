import type { Role } from '@/types/auth';

export function roleHome(role: Role): string {
  return role === 'HRD' ? '/monitoring' : '/attendance';
}
