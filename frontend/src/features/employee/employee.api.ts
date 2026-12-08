import { api } from '@/lib/axios';
import type { Paginated } from '@/types/api';
import type { Role } from '@/types/auth';
import type { Employee } from '@/types/employee';

export interface EmployeeListParams {
  page: number;
  limit: number;
  search: string;
}

export interface CreateEmployeeInput {
  name: string;
  email: string;
  password: string;
  position: string;
  department: string;
  role: Role;
}

export interface UpdateEmployeeInput {
  name: string;
  position: string;
  department: string;
}

export async function listEmployees(params: EmployeeListParams, signal: AbortSignal): Promise<Paginated<Employee>> {
  const { search, ...rest } = params;
  const res = await api.get<Paginated<Employee>>('/employees', {
    params: search ? { ...rest, search } : rest,
    signal,
  });
  return res.data;
}

export async function getEmployee({ id }: { id: string }, signal: AbortSignal): Promise<Employee> {
  const res = await api.get<{ data: Employee }>(`/employees/${encodeURIComponent(id)}`, { signal });
  return res.data.data;
}

export async function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  const res = await api.post<{ data: Employee }>('/employees', input);
  return res.data.data;
}

export async function updateEmployee(id: string, input: UpdateEmployeeInput): Promise<Employee> {
  const res = await api.patch<{ data: Employee }>(`/employees/${encodeURIComponent(id)}`, input);
  return res.data.data;
}

export async function resetEmployeePassword(id: string, newPassword: string): Promise<void> {
  await api.patch(`/auth/users/${encodeURIComponent(id)}/password`, { newPassword });
}
