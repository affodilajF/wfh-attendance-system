import { Global, Module } from '@nestjs/common';
import { AttendanceModule } from './attendance.module';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}

@Module({
  imports: [PrismaModule, AttendanceModule],
})
export class AppModule {}
