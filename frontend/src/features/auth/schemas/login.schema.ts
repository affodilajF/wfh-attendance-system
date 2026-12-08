import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ message: 'Format email tidak valid' })),
  password: z.string().min(1, { message: 'Password wajib diisi' }),
});

export type LoginFormValues = z.input<typeof loginSchema>;
