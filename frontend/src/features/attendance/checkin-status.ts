import { jakartaDate } from '@/lib/date';
import type { Attendance } from '@/types/attendance';

export function todaysCheckedInAt(
  latest: Attendance | undefined,
  loading: boolean,
  today: string = jakartaDate(),
): string | null | undefined {
  if (loading) return undefined;
  if (!latest || latest.attendanceDate !== today) return null;
  return latest.checkedInAt;
}
