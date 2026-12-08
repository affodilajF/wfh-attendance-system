import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Select } from '@/components/ui/select';
import { toApiError } from '@/lib/error';
import { ErrorCode } from '@/lib/error-codes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createEmployee } from './employee.api';
import { createEmployeeSchema, type CreateEmployeeFormValues } from './schemas/employee.schema';

interface CreateEmployeeFormProps {
  onCreated: () => void;
  onCancel: () => void;
}

export function CreateEmployeeForm({ onCreated, onCancel }: CreateEmployeeFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields, isSubmitted, isValid, isSubmitting },
  } = useForm<CreateEmployeeFormValues>({
    resolver: zodResolver(createEmployeeSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', position: '', department: '', role: 'EMPLOYEE' },
  });

  const shownError = (name: keyof CreateEmployeeFormValues) =>
    dirtyFields[name] || isSubmitted ? errors[name]?.message : undefined;

  const onSubmit = async (values: CreateEmployeeFormValues) => {
    try {
      await createEmployee(values);
      toast.success('Karyawan berhasil ditambahkan');
      onCreated();
    } catch (err) {
      const e = toApiError(err);
      if (e.code === ErrorCode.EMAIL_ALREADY_EXISTS) {
        setError('email', { message: e.message });
      } else if (e.code === ErrorCode.VALIDATION_ERROR && e.errors) {
        for (const fieldError of e.errors) {
          setError(fieldError.field as keyof CreateEmployeeFormValues, { message: fieldError.message });
        }
      } else {
        toast.error(e.message);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="name" label="Nama" error={shownError('name')}>
        <Input id="name" aria-invalid={!!shownError('name')} {...register('name')} />
      </FormField>

      <FormField id="email" label="Email" error={shownError('email')}>
        <Input id="email" type="email" autoComplete="off" aria-invalid={!!shownError('email')} {...register('email')} />
      </FormField>

      <FormField id="password" label="Password awal" hint="8 sampai 72 karakter" error={shownError('password')}>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={!!shownError('password')}
          {...register('password')}
        />
      </FormField>

      <FormField id="position" label="Jabatan" error={shownError('position')}>
        <Input id="position" className="uppercase" aria-invalid={!!shownError('position')} {...register('position')} />
      </FormField>

      <FormField id="department" label="Departemen" error={shownError('department')}>
        <Input
          id="department"
          className="uppercase"
          aria-invalid={!!shownError('department')}
          {...register('department')}
        />
      </FormField>

      <FormField id="role" label="Role" error={shownError('role')}>
        <Select id="role" aria-invalid={!!shownError('role')} {...register('role')}>
          <option value="EMPLOYEE">EMPLOYEE</option>
          <option value="HRD">HRD</option>
        </Select>
      </FormField>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting} loading={isSubmitting}>
          Simpan
        </Button>
      </div>
    </form>
  );
}
