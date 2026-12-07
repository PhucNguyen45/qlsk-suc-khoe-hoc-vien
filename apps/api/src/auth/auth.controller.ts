import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService, Me } from './auth.service';
import { LoginDto } from './auth.dto';
import { Public, CurrentUser } from '../common/decorators';
import { env } from '../config/env';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict',
  secure: false, // đặt true khi chạy HTTPS
  path: '/',
} as const;

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: Me }> {
    const { token, user } = await this.auth.login(dto.tenDangNhap, dto.matKhau);
    res.cookie(env.cookieName, token, { ...COOKIE_OPTIONS, maxAge: env.sessionSeconds * 1000 });
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(env.cookieName, COOKIE_OPTIONS);
  }

  @Get('me')
  me(@CurrentUser() user: Me): Me {
    return user;
  }
}
