import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { toApiError } from '@/lib/error';
import { ErrorCode } from '@/lib/error-codes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { changePassword, me } from './auth.api';
import { useAuthStore } from './auth.store';
import { changePasswordSchema, type ChangePasswordFormValues } from './schemas/change-password.schema';

export function ChangePasswordForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onChange',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ChangePasswordFormValues) => {
    try {
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      reset();
      toast.success('Password berhasil diubah');
      setUser(await me());
    } catch (err) {
      const e = toApiError(err);
      if (e.code === ErrorCode.WRONG_CURRENT_PASSWORD) {
        setError('currentPassword', { message: e.message });
      } else if (e.code === ErrorCode.SAME_PASSWORD) {
        setError('newPassword', { message: e.message });
      } else {
        toast.error(e.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="currentPassword" label="Password lama" error={errors.currentPassword?.message}>
        <PasswordInput
          id="currentPassword"
          autoComplete="current-password"
          aria-invalid={!!errors.currentPassword}
          {...register('currentPassword')}
        />
      </FormField>

      <FormField id="newPassword" label="Password baru" error={errors.newPassword?.message}>
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          aria-invalid={!!errors.newPassword}
          {...register('newPassword')}
        />
      </FormField>

      <FormField id="confirmPassword" label="Konfirmasi password baru" error={errors.confirmPassword?.message}>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          {...register('confirmPassword')}
        />
      </FormField>

      <Button type="submit" disabled={!isValid || isSubmitting} loading={isSubmitting}>
        Simpan password
      </Button>
    </form>
  );
}
