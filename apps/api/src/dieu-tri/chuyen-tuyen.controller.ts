import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';
import {
  ChuyenTuyenQuery,
  CreateGiayDto,
  KetQuaChuyenDto,
  NguonQuery,
  SuaGiayDto,
} from './chuyen-tuyen.dto';
import { ChuyenTuyenService } from './chuyen-tuyen.service';

@Controller('chuyen-tuyen')
export class ChuyenTuyenController {
  constructor(private readonly svc: ChuyenTuyenService) {}

  @Roles('BAC_SI', 'CHU_NHIEM', 'VAN_THU')
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() query: ChuyenTuyenQuery) {
    return this.svc.list(user, query);
  }

  // Khai báo trước ':id' để "nguon" không bị hiểu là mã giấy
  @Roles('BAC_SI', 'VAN_THU')
  @Get('nguon')
  nguon(@CurrentUser() user: SessionUser, @Query() query: NguonQuery) {
    return this.svc.nguon(user, query.idHv);
  }

  @Roles('BAC_SI', 'CHU_NHIEM', 'VAN_THU')
  @GhiNhatKy('XEM', 'GIAY_CHUYEN_TUYEN')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.detail(user, id);
  }

  @Roles('BAC_SI', 'VAN_THU')
  @GhiNhatKy('THEM', 'GIAY_CHUYEN_TUYEN')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateGiayDto) {
    return this.svc.create(user, dto);
  }

  @Roles('CHU_NHIEM')
  @GhiNhatKy('DUYET', 'GIAY_CHUYEN_TUYEN')
  @Post(':id/duyet')
  duyet(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.duyet(user, id);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'GIAY_CHUYEN_TUYEN')
  @Put(':id')
  sua(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: SuaGiayDto) {
    return this.svc.sua(user, id, dto);
  }

  @Roles('BAC_SI', 'CHU_NHIEM', 'VAN_THU')
  @GhiNhatKy('HUY', 'GIAY_CHUYEN_TUYEN')
  @Post(':id/huy')
  huy(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.huy(user, id);
  }

  @Roles('BAC_SI', 'VAN_THU')
  @GhiNhatKy('SUA', 'GIAY_CHUYEN_TUYEN')
  @Post(':id/da-chuyen')
  daChuyen(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.daChuyen(user, id);
  }

  @Roles('BAC_SI', 'VAN_THU')
  @GhiNhatKy('SUA', 'GIAY_CHUYEN_TUYEN')
  @Post(':id/ket-qua')
  ketQua(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: KetQuaChuyenDto) {
    return this.svc.ketQua(user, id, dto);
  }
}
