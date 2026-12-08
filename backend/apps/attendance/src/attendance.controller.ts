import {
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppException, ErrorCode, Roles, RolesGuard } from '@app/common';
import { createReadStream } from 'fs';
import { access } from 'fs/promises';
import { memoryStorage } from 'multer';
import type { Response } from 'express';
import { AttendanceService } from './attendance.service';
import { ListAllAttendanceDto, ListAttendanceDto, ListEmployeeAttendanceDto } from './dto/attendance.dto';

@Controller('attendances')
@UseGuards(RolesGuard)
export class AttendanceController {
  constructor(private att: AttendanceService) { }

  @Post()
  @Roles('EMPLOYEE')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Headers('x-user-id') userId: string,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    return { data: await this.att.create(userId, photo) };
  }

  @Get()
  @Roles('HRD')
  list(@Query() q: ListAllAttendanceDto) {
    return this.att.listAll(q);
  }

  @Get('employees/:employeeId')
  listByEmployee(
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') role: string,
    @Param('employeeId') employeeId: string,
    @Query() q: ListEmployeeAttendanceDto,
  ) {
    return this.att.listByEmployee(userId, role, employeeId, q);
  }

  @Get(':id/photo')
  async photo(
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') role: string,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const path = await this.att.getPhoto(userId, role, id);
    try {
      await access(path);
    } catch {
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Foto tidak tersedia');
    }
    res.setHeader('Content-Type', path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    createReadStream(path).pipe(res);
  }
}
