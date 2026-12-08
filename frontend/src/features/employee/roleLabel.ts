import type { Role } from '@/types/auth';

export function roleLabel(role: Role): string {
  return role === 'HRD' ? 'HRD' : 'Karyawan';
}
