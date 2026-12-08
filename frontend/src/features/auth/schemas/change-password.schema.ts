import { z } from 'zod';

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Password lama wajib diisi' }),
    newPassword: z
      .string()
      .min(8, { message: 'Password minimal 8 karakter' })
      .max(72, { message: 'Password maksimal 72 karakter' }),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.input<typeof changePasswordSchema>;
