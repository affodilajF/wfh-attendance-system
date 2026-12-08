import { api } from '@/lib/axios';
import type { User } from '@/types/auth';

export interface LoginInput {
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export async function login(input: LoginInput): Promise<void> {
  await api.post('/auth/login', input);
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function me(): Promise<User> {
  const res = await api.get<{ data: User }>('/auth/me');
  return res.data.data;
}

export async function changePassword(input: ChangePasswordInput): Promise<void> {
  await api.patch('/auth/password', input);
}
