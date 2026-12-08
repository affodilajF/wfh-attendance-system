import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Input } from '@/components/ui/input';
import { toApiError } from '@/lib/error';
import type { Employee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { updateEmployee } from './employee.api';
import { roleLabel } from './roleLabel';
import { updateEmployeeSchema, type UpdateEmployeeFormValues } from './schemas/employee.schema';

interface EditEmployeeFormProps {
  employee: Employee;
}

export function EditEmployeeForm({ employee }: EditEmployeeFormProps) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<UpdateEmployeeFormValues>({
    resolver: zodResolver(updateEmployeeSchema),
    mode: 'onTouched',
    defaultValues: { name: employee.name, position: employee.position, department: employee.department },
  });

  const onSubmit = async (values: UpdateEmployeeFormValues) => {
    try {
      await updateEmployee(employee.id, values);
      toast.success('Data karyawan diperbarui');
      navigate('/employees');
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField id="name" label="Nama" error={errors.name?.message}>
        <Input id="name" aria-invalid={!!errors.name} {...register('name')} />
      </FormField>

      <FormField id="email" label="Email">
        <Input id="email" value={employee.email} disabled />
      </FormField>

      <FormField id="position" label="Jabatan" error={errors.position?.message}>
        <Input id="position" className="uppercase" aria-invalid={!!errors.position} {...register('position')} />
      </FormField>

      <FormField id="department" label="Departemen" error={errors.department?.message}>
        <Input id="department" className="uppercase" aria-invalid={!!errors.department} {...register('department')} />
      </FormField>

      <FormField id="role" label="Role">
        <Input id="role" value={roleLabel(employee.role)} disabled />
      </FormField>

      <div className="flex items-center justify-end gap-3 pt-2">
        <ButtonLink to="/employees" variant="secondary">
          Batal
        </ButtonLink>
        <Button type="submit" disabled={!isValid || isSubmitting} loading={isSubmitting}>
          Simpan perubahan
        </Button>
      </div>
    </form>
  );
}
