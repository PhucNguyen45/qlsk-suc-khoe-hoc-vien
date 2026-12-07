import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthService, Me } from './auth.service';
import { Public, CurrentUser } from '../common/decorators';
import { env } from '../config/env';
import type { SessionUser } from '../db/session';

class LoginDto {
  @IsString() @MinLength(1) @MaxLength(50) tenDangNhap!: string;
  @IsString() @MinLength(1) @MaxLength(200) matKhau!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<{ user: Me }> {
    const { token, user } = await this.auth.login(dto.tenDangNhap, dto.matKhau);
    res.cookie(env.cookieName, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: false, // đặt true khi chạy HTTPS
      maxAge: env.cookieMaxAgeMs,
      path: '/',
    });
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(env.cookieName, { path: '/' });
  }

  @Get('me')
  me(@CurrentUser() user: SessionUser & { hoTen?: string }): Me {
    return { idNd: user.idNd, hoTen: user.hoTen ?? '', vaiTro: user.vaiTro, idTd: user.idTd };
  }
}
