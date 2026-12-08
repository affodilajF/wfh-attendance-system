import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AppException, buildPage, ErrorCode, UUID_RE } from '@app/common';
import type { Prisma } from '../../generated/identity';
import { PrismaService } from '../prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { ListEmployeeDto } from './dto/list-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

type EmployeeRow = {
  id: string;
  name: string;
  position: string;
  department: string;
  createdAt: Date;
  updatedAt: Date;
  user: { email: string; role: 'HRD' | 'EMPLOYEE' };
};

const withUser = { user: { select: { email: true, role: true } } } as const;

function toDto(e: EmployeeRow) {
  return {
    id: e.id,
    name: e.name,
    email: e.user.email,
    position: e.position,
    department: e.department,
    role: e.user.role,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

const notFound = () =>
  new AppException(404, ErrorCode.EMPLOYEE_NOT_FOUND, 'Data karyawan tidak ditemukan');

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) { }

  async list(q: ListEmployeeDto) {
    const search = q.search?.trim();
    const where: Prisma.EmployeeWhereInput = search
      ? {
        OR: [
          { name: { contains: search } },
          { user: { email: { contains: search } } },
        ],
      }
      : {};

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.employee.findMany({
        where,
        include: withUser,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.employee.count({ where }),
    ]);
    return buildPage(rows.map(toDto), q.page, q.limit, total);
  }

  async getById(id: string) {
    if (!UUID_RE.test(id)) throw notFound();
    const row = await this.prisma.employee.findUnique({ where: { id }, include: withUser });
    if (!row) throw notFound();
    return toDto(row);
  }

  async create(actorId: string, dto: CreateEmployeeDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) {
      throw new AppException(409, ErrorCode.EMAIL_ALREADY_EXISTS, 'Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const id = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: dto.email,
            passwordHash,
            role: dto.role,
            createdBy: actorId,
          },
        });
        await tx.employee.create({
          data: {
            id: user.id,
            name: dto.name,
            position: dto.position.toUpperCase(),
            department: dto.department.toUpperCase(),
            createdBy: actorId,
          },
        });
        return user.id;
      });
      return this.getById(id);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new AppException(409, ErrorCode.EMAIL_ALREADY_EXISTS, 'Email sudah terdaftar');
      }
      throw e;
    }
  }

  async update(actorId: string, id: string, dto: UpdateEmployeeDto) {
    await this.getById(id);

    const data: Prisma.EmployeeUpdateInput = { updatedBy: actorId };
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.position !== undefined) data.position = dto.position.toUpperCase();
    if (dto.department !== undefined) data.department = dto.department.toUpperCase();

    await this.prisma.employee.update({ where: { id }, data });
    return this.getById(id);
  }

  async batch(ids: string[]) {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return { data: [] };

    const rows = await this.prisma.employee.findMany({
      where: { id: { in: unique } },
      select: { id: true, name: true, position: true, department: true },
    });
    return { data: rows };
  }
}
