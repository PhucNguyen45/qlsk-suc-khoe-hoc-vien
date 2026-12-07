import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { IS_PUBLIC } from '../common/decorators';
import { env } from '../config/env';

/** Lớp 1 xác thực: kiểm tra cookie JWT, rồi đọc lại người dùng từ CSDL. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest();
    const token = req.cookies?.[env.cookieName];
    if (!token) throw new UnauthorizedException('Chưa đăng nhập');

    let payload: { sub?: number };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ');
    }

    const me = await this.auth.loadActiveUser(Number(payload.sub));
    if (!me) throw new UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị khóa');
    req.user = me;
    return true;
  }
}
