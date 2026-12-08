import { api } from '@/lib/axios';
import type { Paginated } from '@/types/api';
import type { Attendance, CheckInResult } from '@/types/attendance';

export interface PageParams {
  page: number;
  limit: number;
}

export interface EmployeeAttendanceParams extends PageParams {
  employeeId: string;
  attendanceDate?: string;
}

export async function createAttendance(photo: Blob): Promise<CheckInResult> {
  const form = new FormData();
  form.append('photo', photo, 'presensi.jpg');
  const res = await api.post<{ data: CheckInResult }>('/attendances', form);
  return res.data.data;
}

export interface AttendanceListParams extends PageParams {
  attendanceDate?: string;
}

export async function listAttendances(
  { page, limit, attendanceDate }: AttendanceListParams,
  signal: AbortSignal,
): Promise<Paginated<Attendance>> {
  const res = await api.get<Paginated<Attendance>>('/attendances', {
    params: { page, limit, attendanceDate: attendanceDate || undefined },
    signal,
  });
  return res.data;
}

export async function listEmployeeAttendances(
  { employeeId, page, limit, attendanceDate }: EmployeeAttendanceParams,
  signal: AbortSignal,
): Promise<Paginated<Attendance>> {
  const res = await api.get<Paginated<Attendance>>(`/attendances/employees/${encodeURIComponent(employeeId)}`, {
    params: { page, limit, attendanceDate: attendanceDate || undefined },
    signal,
  });
  return res.data;
}
