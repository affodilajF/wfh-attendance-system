import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Roles, RolesGuard } from '@app/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';
import { ChangePasswordDto, ResetPasswordDto } from './password.dto';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
};

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) { }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.auth.login(dto);
    res.cookie('token', token, COOKIE_OPTIONS);
    return { data: user };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('token', { path: '/', httpOnly: true, secure: true, sameSite: 'lax' });
  }

  @Get('me')
  async me(@Headers('x-user-id') userId: string) {
    return { data: await this.auth.me(userId) };
  }

  @Patch('password')
  @HttpCode(204)
  async changePassword(
    @Headers('x-user-id') userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    await this.auth.changePassword(userId, dto);
  }

  @Patch('users/:id/password')
  @HttpCode(204)
  @UseGuards(RolesGuard)
  @Roles('HRD')
  async resetPassword(
    @Headers('x-user-id') actorId: string,
    @Param('id') id: string,
    @Body() dto: ResetPasswordDto,
  ) {
    await this.auth.resetPassword(actorId, id, dto);
  }
}
