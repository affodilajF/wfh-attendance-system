import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { PasswordInput } from '@/components/ui/password-input';
import { toApiError } from '@/lib/error';
import { ErrorCode } from '@/lib/error-codes';
import type { Employee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { resetEmployeePassword } from './employee.api';
import { resetPasswordSchema, type ResetPasswordFormValues } from './schemas/employee.schema';

interface ResetPasswordDialogProps {
  employee: Employee;
  open: boolean;
  onClose: () => void;
}

export function ResetPasswordDialog({ employee, open, onClose }: ResetPasswordDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={`Reset password ${employee.name}`}>
      <ResetPasswordForm employeeId={employee.id} onDone={onClose} />
    </Dialog>
  );
}

function ResetPasswordForm({ employeeId, onDone }: { employeeId: string; onDone: () => void }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
    defaultValues: { newPassword: '' },
  });

  const onSubmit = async ({ newPassword }: ResetPasswordFormValues) => {
    try {
      await resetEmployeePassword(employeeId, newPassword);
      toast.success('Password karyawan berhasil direset');
      onDone();
    } catch (err) {
      const e = toApiError(err);
      if (e.code === ErrorCode.VALIDATION_ERROR) {
        setError('newPassword', { message: e.message });
      } else {
        toast.error(e.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField
        id="newPassword"
        label="Password baru"
        hint="8 sampai 72 karakter. Sampaikan password baru ini ke karyawan."
        error={errors.newPassword?.message}
      >
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          aria-invalid={!!errors.newPassword}
          {...register('newPassword')}
        />
      </FormField>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting} loading={isSubmitting}>
          Reset password
        </Button>
      </div>
    </form>
  );
}
