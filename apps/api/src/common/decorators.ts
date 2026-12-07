import {
  createParamDecorator,
  ExecutionContext,
  Param,
  ParseIntPipe,
  SetMetadata,
} from '@nestjs/common';
import type { Role } from '../db/session';

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Người dùng do JwtAuthGuard gắn vào request. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().user;
});

/** Tham số :id kiểu số trên đường dẫn. */
export const IdParam = () => Param('id', ParseIntPipe);
