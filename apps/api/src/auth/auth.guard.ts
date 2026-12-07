import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { IS_PUBLIC, ROLES_KEY } from '../common/decorators';
import { env } from '../config/env';
import type { Role } from '../db/session';

/** Lớp 1 xác thực: kiểm tra cookie JWT, rồi đọc lại người dùng từ CSDL. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest();
    const token = req.cookies?.[env.cookieName];
    if (!token) throw new UnauthorizedException('Chưa đăng nhập');

    let payload: { sub?: number };
    try {
      payload = await this.jwt.verifyAsync(token, { secret: env.jwtSecret });
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ');
    }

    const me = await this.auth.loadActiveUser(Number(payload.sub));
    if (!me) throw new UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị khóa');
    req.user = { idNd: me.idNd, vaiTro: me.vaiTro, idTd: me.idTd, hoTen: me.hoTen };
    return true;
  }
}

/** Lớp 1 phân quyền: chặn theo vai trò trên từng route. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!roles || roles.length === 0) return true;
    const req = ctx.switchToHttp().getRequest();
    const vaiTro: Role | undefined = req.user?.vaiTro;
    if (!vaiTro || !roles.includes(vaiTro)) {
      throw new ForbiddenException('Vai trò này không được thực hiện thao tác');
    }
    return true;
  }
}
