import { Injectable } from '@nestjs/common';
import { AppException, buildPage, ErrorCode, UUID_RE } from '@app/common';
import { PrismaService } from './prisma.service';
import { EmployeeClientService, EmployeeProfile } from './employee-client.service';
import { ListAllAttendanceDto, ListAttendanceDto, ListEmployeeAttendanceDto } from './dto/attendance.dto';
import { jakartaDate } from './utils/date.util';
import { deletePhoto, detectImageExt, MAX_PHOTO_BYTES, savePhoto } from './utils/photo.util';

type AttendanceRow = {
  id: string;
  employeeId: string;
  attendanceDate: Date;
  checkedInAt: Date;
  photoPath: string;
};

function toDto(row: AttendanceRow, employee: EmployeeProfile | null) {
  return {
    id: row.id,
    attendanceDate: row.attendanceDate.toISOString().slice(0, 10),
    checkedInAt: row.checkedInAt,
    photoUrl: `/api/attendances/${row.id}/photo`,
    employee,
  };
}

const notFoundEmployee = () =>
  new AppException(404, ErrorCode.EMPLOYEE_NOT_FOUND, 'Data karyawan tidak ditemukan');

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private employees: EmployeeClientService,
  ) { }

  async create(employeeId: string, photo: Express.Multer.File | undefined) {
    if (!photo) throw new AppException(400, ErrorCode.PHOTO_REQUIRED, 'Foto wajib diunggah');
    if (photo.size > MAX_PHOTO_BYTES) {
      throw new AppException(413, ErrorCode.PHOTO_TOO_LARGE, 'Ukuran foto maksimal 2 MB');
    }
    const ext = detectImageExt(photo.buffer);
    if (!ext) throw new AppException(400, ErrorCode.INVALID_IMAGE, 'File bukan gambar yang valid');

    const now = new Date();
    const attendanceDate = jakartaDate(now);
    const path = await savePhoto(photo.buffer, ext);

    try {
      const row = await this.prisma.attendance.create({
        data: {
          employeeId,
          attendanceDate: new Date(attendanceDate),
          checkedInAt: now,
          photoPath: path,
        },
      });
      return { id: row.id, attendanceDate, checkedInAt: row.checkedInAt };
    } catch (e: any) {
      await deletePhoto(path);
      if (e?.code === 'P2002') {
        throw new AppException(409, ErrorCode.ALREADY_CHECKED_IN, 'Anda sudah presensi hari ini');
      }
      throw e;
    }
  }

  async listAll(q: ListAllAttendanceDto) {
    const where = q.attendanceDate ? { attendanceDate: new Date(q.attendanceDate) } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.attendance.findMany({
        where,
        orderBy: [{ checkedInAt: 'desc' }, { id: 'desc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.attendance.count({ where }),
    ]);

    const profiles = await this.employees.findByIds(rows.map((r) => r.employeeId));
    return buildPage(
      rows.map((r) => toDto(r, profiles.get(r.employeeId) ?? null)),
      q.page,
      q.limit,
      total,
    );
  }

  async listByEmployee(
    actorId: string,
    actorRole: string,
    employeeId: string,
    q: ListEmployeeAttendanceDto,
  ) {
    if (actorRole !== 'HRD' && actorId !== employeeId) {
      throw new AppException(403, ErrorCode.FORBIDDEN, 'Anda tidak memiliki akses ke riwayat presensi ini');
    }
    if (!UUID_RE.test(employeeId)) throw notFoundEmployee();


    const profile = (await this.employees.findByIds([employeeId])).get(employeeId);
    if (!profile) throw notFoundEmployee();

    const where = {
      employeeId,
      ...(q.attendanceDate ? { attendanceDate: new Date(q.attendanceDate) } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.attendance.findMany({
        where,
        orderBy: [{ checkedInAt: 'desc' }, { id: 'desc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.attendance.count({ where }),
    ]);
    return buildPage(
      rows.map((r) => toDto(r, profile)),
      q.page,
      q.limit,
      total,
    );
  }

  async getPhoto(actorId: string, actorRole: string, id: string): Promise<string> {
    const row = await this.prisma.attendance.findUnique({ where: { id } });
    if (!row) throw new AppException(404, ErrorCode.NOT_FOUND, 'Data presensi tidak ditemukan');

    if (actorRole !== 'HRD' && actorId !== row.employeeId) {
      throw new AppException(403, ErrorCode.FORBIDDEN, 'Anda tidak memiliki akses ke foto presensi ini');
    }
    return row.photoPath;
  }
}
