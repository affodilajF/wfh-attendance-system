import { IsOptional, ValidateBy, type ValidationOptions } from 'class-validator';
import { PaginationQueryDto } from '@app/common';
import { isCalendarDate } from '../utils/date.util';

export class ListAttendanceDto extends PaginationQueryDto {
  limit: number = 15;
}

function IsCalendarDate(validationOptions?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isCalendarDate',
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isCalendarDate(value),
        defaultMessage: () => 'attendanceDate harus tanggal valid berformat YYYY-MM-DD',
      },
    },
    validationOptions,
  );
}

export class ListAllAttendanceDto extends ListAttendanceDto {
  @IsOptional()
  @IsCalendarDate()
  attendanceDate?: string;
}

export class ListEmployeeAttendanceDto extends ListAllAttendanceDto {}
