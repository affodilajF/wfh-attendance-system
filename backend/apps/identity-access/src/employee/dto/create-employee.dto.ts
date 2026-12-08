import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateEmployeeDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(150, { message: 'Email maksimal 150 karakter' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(72, { message: 'Password maksimal 72 karakter' })
  password: string;

  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
  name: string;

  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Jabatan wajib diisi' })
  @MaxLength(100, { message: 'Jabatan maksimal 100 karakter' })
  position: string;

  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Departemen wajib diisi' })
  @MaxLength(100, { message: 'Departemen maksimal 100 karakter' })
  department: string;

  @IsIn(['HRD', 'EMPLOYEE'], { message: 'Role harus HRD atau EMPLOYEE' })
  role: 'HRD' | 'EMPLOYEE';
}
