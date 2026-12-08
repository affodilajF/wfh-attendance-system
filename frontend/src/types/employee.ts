import type { Role } from './auth';

export interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}
