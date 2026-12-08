export type Role = 'HRD' | 'EMPLOYEE';

export interface User {
  id: string;
  email: string;
  role: Role;
  name: string;
  position: string;
  department: string;
  isPasswordChanged: boolean;
}
