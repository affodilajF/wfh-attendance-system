import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AppException, ErrorCode } from '@app/common';
import { PrismaService } from '../prisma.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto, ResetPasswordDto } from './dto/password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) { }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    const valid = user !== null && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !valid) {
      throw new AppException(401, ErrorCode.INVALID_CREDENTIALS, 'Email atau password salah');
    }

    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return {
      token,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employee: true },
    });
    if (!user || !user.employee) {
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Data karyawan tidak ditemukan');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.employee.name,
      position: user.employee.position,
      department: user.employee.department,
      isPasswordChanged: user.updatedBy === user.id,
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Data karyawan tidak ditemukan');
    }

    const currentOk = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!currentOk) {
      throw new AppException(400, ErrorCode.WRONG_CURRENT_PASSWORD, 'Password lama salah');
    }
    if (dto.currentPassword === dto.newPassword) {
      throw new AppException(400, ErrorCode.SAME_PASSWORD, 'Password baru tidak boleh sama dengan password lama');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await bcrypt.hash(dto.newPassword, 10),
        updatedBy: userId,
      },
    });
  }

  async resetPassword(actorId: string, targetId: string, dto: ResetPasswordDto) {
    const target = await this.prisma.user.findUnique({ where: { id: targetId } });
    if (!target) {
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Data karyawan tidak ditemukan');
    }

    if (target.role === 'HRD') {
      throw new AppException(403, ErrorCode.FORBIDDEN, 'Anda tidak memiliki akses');
    }

    await this.prisma.user.update({
      where: { id: target.id },
      data: {
        passwordHash: await bcrypt.hash(dto.newPassword, 10),
        updatedBy: actorId,
      },
    });
  }
}
