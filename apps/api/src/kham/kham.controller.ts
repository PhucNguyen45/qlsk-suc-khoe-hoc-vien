import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { KhamService } from './kham.service';
import {
  ChiTieuDto, ChuyenKhoaDto, CreateLuotKhamDto, CreatePhieuKhamDto, DonThuocDto, DuyetDto, GuiDuyetDto, SuaPhieuDaDuyetDto,
} from './kham.dto';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Controller()
export class KhamController {
  constructor(private readonly svc: KhamService) {}

  @Roles('BAC_SI')
  @Post('luot-kham')
  createLuotKham(@CurrentUser() user: SessionUser, @Body() dto: CreateLuotKhamDto) {
    return this.svc.createLuotKham(user, dto);
  }

  @Roles('BAC_SI')
  @Post('don-thuoc')
  createDonThuoc(@CurrentUser() user: SessionUser, @Body() dto: DonThuocDto) {
    return this.svc.createDonThuoc(user, dto);
  }

  @Roles('BAC_SI')
  @Post('phieu-kham')
  createPhieu(@CurrentUser() user: SessionUser, @Body() dto: CreatePhieuKhamDto) {
    return this.svc.createPhieu(user, dto);
  }

  @Roles('BAC_SI')
  @Put('phieu-kham/:id/chi-tieu')
  chiTieu(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: ChiTieuDto) {
    return this.svc.upsertChiTieu(user, id, dto);
  }

  @Roles('BAC_SI')
  @Put('phieu-kham/:id/chuyen-khoa')
  chuyenKhoa(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: ChuyenKhoaDto) {
    return this.svc.upsertChuyenKhoa(user, id, dto);
  }

  @Roles('BAC_SI')
  @Post('phieu-kham/:id/gui-duyet')
  guiDuyet(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: GuiDuyetDto) {
    return this.svc.guiDuyet(user, id, dto);
  }

  @Roles('CHU_NHIEM')
  @Get('phieu-kham/cho-duyet')
  choDuyet(@CurrentUser() user: SessionUser) {
    return this.svc.listChoDuyet(user);
  }

  @Roles('CHU_NHIEM')
  @Post('phieu-kham/:id/duyet')
  duyet(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: DuyetDto) {
    return this.svc.duyet(user, id, dto);
  }

  @Roles('CHU_NHIEM', 'BAC_SI')
  @Patch('phieu-kham/:id')
  sua(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: SuaPhieuDaDuyetDto) {
    return this.svc.suaPhieuDaDuyet(user, id, dto);
  }
}
