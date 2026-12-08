import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { LuotKhamService } from './luot-kham.service';
import { CreateLuotKhamDto, LuotKhamQuery } from './luot-kham.dto';
import { CurrentUser, Roles } from '../common/decorators';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';

@Roles('BAC_SI')
@Controller('luot-kham')
export class LuotKhamController {
  constructor(private readonly svc: LuotKhamService) {}

  @Roles('BAC_SI', 'CHU_NHIEM') // chủ nhiệm: chỉ xem (M06)
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: LuotKhamQuery) {
    return this.svc.list(user, query);
  }

  @GhiNhatKy('THEM', 'LUOT_KHAM')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateLuotKhamDto) {
    return this.svc.create(user, dto);
  }
}
