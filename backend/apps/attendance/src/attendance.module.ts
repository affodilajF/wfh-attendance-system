import { Module } from '@nestjs/common';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { EmployeeClientService } from './employee-client.service';

@Module({
  controllers: [AttendanceController],
  providers: [AttendanceService, EmployeeClientService],
})
export class AttendanceModule {}
