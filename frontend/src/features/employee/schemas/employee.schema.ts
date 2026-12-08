import { z } from 'zod';

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, { message: `${label} wajib diisi` })
    .max(max, { message: `${label} maksimal ${max} karakter` });

const password = z
  .string()
  .min(8, { message: 'Password minimal 8 karakter' })
  .max(72, { message: 'Password maksimal 72 karakter' });

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: 'Format email tidak valid' }).max(150, { message: 'Email maksimal 150 karakter' }));

export const createEmployeeSchema = z.object({
  name: requiredText('Nama', 100),
  email,
  password,
  position: requiredText('Jabatan', 100),
  department: requiredText('Departemen', 100),
  role: z.enum(['HRD', 'EMPLOYEE'], { message: 'Role wajib dipilih' }),
});

export const updateEmployeeSchema = z.object({
  name: requiredText('Nama', 100),
  position: requiredText('Jabatan', 100),
  department: requiredText('Departemen', 100),
});

export const resetPasswordSchema = z.object({
  newPassword: password,
});

export type CreateEmployeeFormValues = z.input<typeof createEmployeeSchema>;
export type UpdateEmployeeFormValues = z.input<typeof updateEmployeeSchema>;
export type ResetPasswordFormValues = z.input<typeof resetPasswordSchema>;
