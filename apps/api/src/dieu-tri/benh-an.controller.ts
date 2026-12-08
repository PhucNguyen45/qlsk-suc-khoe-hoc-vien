import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';
import { BenhAnQuery, CreateBenhAnDto, DienBienDto, KetThucDto, SuaBenhAnDto } from './benh-an.dto';
import { BenhAnService } from './benh-an.service';

@Controller('benh-an')
export class BenhAnController {
  constructor(private readonly svc: BenhAnService) {}

  @Roles('BAC_SI', 'CHU_NHIEM')
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: BenhAnQuery) {
    return this.svc.list(user, query);
  }

  @Roles('BAC_SI', 'CHU_NHIEM')
  @GhiNhatKy('XEM', 'BENH_AN')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.detail(user, id);
  }

  @Roles('BAC_SI')
  @GhiNhatKy('THEM', 'BENH_AN')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateBenhAnDto) {
    return this.svc.create(user, dto);
  }

  @Roles('BAC_SI')
  @GhiNhatKy('SUA', 'BENH_AN')
  @Put(':id')
  update(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: SuaBenhAnDto) {
    return this.svc.update(user, id, dto);
  }

  @Roles('BAC_SI')
  @GhiNhatKy('THEM', 'DIEN_BIEN_DIEU_TRI')
  @Post(':id/dien-bien')
  dienBien(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: DienBienDto) {
    return this.svc.ghiDienBien(user, id, dto);
  }

  @Roles('BAC_SI')
  @GhiNhatKy('KET_THUC', 'BENH_AN')
  @Post(':id/ket-thuc')
  ketThuc(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: KetThucDto) {
    return this.svc.ketThuc(user, id, dto);
  }
}
