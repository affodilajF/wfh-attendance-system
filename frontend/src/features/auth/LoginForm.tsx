import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { toApiError } from '@/lib/error';
import { ErrorCode } from '@/lib/error-codes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { login, me } from './auth.api';
import { useAuthStore } from './auth.store';
import { loginSchema, type LoginFormValues } from './schemas/login.schema';

export function LoginForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values);
      setUser(await me());
    } catch (err) {
      const e = toApiError(err);
      setServerError(e.code === ErrorCode.INVALID_CREDENTIALS ? 'Email atau password salah' : e.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="username" aria-invalid={!!errors.email} {...register('email')} />
      </FormField>

      <FormField id="password" label="Password" error={errors.password?.message}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>

      {serverError && (
        <p role="alert" className="rounded-control bg-danger-soft p-2 text-sm text-danger">
          {serverError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={!isValid || isSubmitting} loading={isSubmitting}>
        Masuk
      </Button>
    </form>
  );
}
