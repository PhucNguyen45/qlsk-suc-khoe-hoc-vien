import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { HocVienService } from './hoc-vien.service';
import { CreateHocVienDto } from './hoc-vien.dto';
import { CurrentUser, Roles } from '../common/decorators';
import { PagingQuery } from '../common/paging';
import type { SessionUser } from '../db/session';

@Controller('hoc-vien')
export class HocVienController {
  constructor(private readonly svc: HocVienService) {}

  @Roles('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD')
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() paging: PagingQuery, @Query('q') q?: string) {
    return this.svc.list(user, paging, q);
  }

  @Roles('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number) {
    return this.svc.detail(user, id);
  }

  @Roles('VAN_THU')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateHocVienDto) {
    return this.svc.create(user, dto);
  }
}
