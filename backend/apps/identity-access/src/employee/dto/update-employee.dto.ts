import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateEmployeeDto {
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
  name?: string;

  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Jabatan tidak boleh kosong' })
  @MaxLength(100, { message: 'Jabatan maksimal 100 karakter' })
  position?: string;

  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty({ message: 'Departemen tidak boleh kosong' })
  @MaxLength(100, { message: 'Departemen maksimal 100 karakter' })
  department?: string;
}
