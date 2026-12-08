import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page harus angka bulat' })
  @Min(1, { message: 'page minimal 1' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit harus angka bulat' })
  @Min(1, { message: 'limit minimal 1' })
  @Max(50, { message: 'limit maksimal 50' })
  limit: number = 10;
}

export function buildPage<T>(data: T[], page: number, limit: number, total: number) {
  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
