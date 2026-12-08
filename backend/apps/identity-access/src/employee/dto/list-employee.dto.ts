import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '@app/common';

export class ListEmployeeDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Kata kunci maksimal 100 karakter' })
  search?: string;
}
