import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { DonThuocService } from './don-thuoc.service';
import { DonThuocDto, DonThuocQuery } from './don-thuoc.dto';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Roles('BAC_SI')
@Controller('don-thuoc')
export class DonThuocController {
  constructor(private readonly svc: DonThuocService) {}

  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: DonThuocQuery) {
    return this.svc.list(user, query);
  }

  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: DonThuocDto) {
    return this.svc.create(user, dto);
  }
}
