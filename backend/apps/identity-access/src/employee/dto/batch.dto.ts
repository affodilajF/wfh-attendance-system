import { ArrayMaxSize, IsArray, IsUUID } from 'class-validator';

export class BatchEmployeeDto {
  @IsArray()
  @ArrayMaxSize(50, { message: 'Maksimal 50 ID per permintaan' })
  @IsUUID('4', { each: true, message: 'ID harus berformat UUID' })
  employeeIds: string[];
}
