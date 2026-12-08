import { Module } from '@nestjs/common';
import { EmployeeController, InternalEmployeeController } from './employee.controller';
import { EmployeeService } from './employee.service';

@Module({
  controllers: [EmployeeController, InternalEmployeeController],
  providers: [EmployeeService],
})
export class EmployeeModule {}
