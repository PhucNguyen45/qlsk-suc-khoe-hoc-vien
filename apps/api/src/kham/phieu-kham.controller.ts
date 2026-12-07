import { Body, Controller, Get, Patch, Post, Put, Query } from '@nestjs/common';
import { PhieuKhamService } from './phieu-kham.service';
import {
  ChiTieuDto,
  ChuyenKhoaDto,
  CreatePhieuKhamDto,
  KetLuanPhieuDto,
  PhieuKhamQuery,
  SuaPhieuDaDuyetDto,
  TheLucDto,
} from './phieu-kham.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Controller('phieu-kham')
export class PhieuKhamController {
  constructor(private readonly svc: PhieuKhamService) {}

  @Roles('BAC_SI')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreatePhieuKhamDto) {
    return this.svc.create(user, dto);
  }

  @Roles('BAC_SI')
  @Put(':id/chi-tieu')
  ghiChiTieu(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: ChiTieuDto) {
    return this.svc.ghiChiTieu(user, id, dto);
  }

  @Roles('BAC_SI')
  @Put(':id/chuyen-khoa')
  ghiChuyenKhoa(
    @CurrentUser() user: SessionUser,
    @IdParam() id: number,
    @Body() dto: ChuyenKhoaDto,
  ) {
    return this.svc.ghiChuyenKhoa(user, id, dto);
  }

  @Roles('BAC_SI')
  @Post(':id/gui-duyet')
  guiDuyet(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: KetLuanPhieuDto) {
    return this.svc.guiDuyet(user, id, dto);
  }

  @Roles('BAC_SI', 'CHU_NHIEM')
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: PhieuKhamQuery) {
    return this.svc.list(user, query);
  }

  // Khai báo trước ':id' để "cho-duyet" không bị hiểu là mã phiếu
  @Roles('CHU_NHIEM')
  @Get('cho-duyet')
  listChoDuyet(@CurrentUser() user: SessionUser) {
    return this.svc.listChoDuyet(user);
  }

  @Roles('BAC_SI', 'CHU_NHIEM')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.detail(user, id);
  }

  @Roles('BAC_SI')
  @Put(':id')
  capNhatTheLuc(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: TheLucDto) {
    return this.svc.capNhatTheLuc(user, id, dto);
  }

  @Roles('CHU_NHIEM')
  @Post(':id/duyet')
  duyet(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: KetLuanPhieuDto) {
    return this.svc.duyet(user, id, dto);
  }

  @Roles('CHU_NHIEM', 'BAC_SI')
  @Patch(':id')
  suaDaDuyet(
    @CurrentUser() user: SessionUser,
    @IdParam() id: number,
    @Body() dto: SuaPhieuDaDuyetDto,
  ) {
    return this.svc.suaDaDuyet(user, id, dto);
  }
}
