import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../common/decorators';
import type { Role } from '../db/session';

/** Lớp 1 phân quyền: chặn theo vai trò trên từng route. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!roles || roles.length === 0) return true;
    const req = ctx.switchToHttp().getRequest();
    const vaiTro: Role | undefined = req.user?.vaiTro;
    if (!vaiTro || !roles.includes(vaiTro)) {
      throw new ForbiddenException('Vai trò này không được thực hiện thao tác');
    }
    return true;
  }
}
