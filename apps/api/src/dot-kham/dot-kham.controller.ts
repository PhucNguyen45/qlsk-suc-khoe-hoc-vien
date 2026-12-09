import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';
import { DotKhamService } from './dot-kham.service';
import { CreateDotKhamDto, DoiLichDto, GuiLichDto } from './dot-kham.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';

@Controller('dot-kham')
export class DotKhamController {
  constructor(private readonly svc: DotKhamService) {}

  @Roles('VAN_THU', 'CHU_NHIEM', 'BAC_SI') // bác sĩ cần chọn đợt khi lập phiếu
  @Get()
  list(@CurrentUser() user: SessionUser) {
    return this.svc.list(user);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('THEM', 'DOT_KHAM')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateDotKhamDto) {
    return this.svc.create(user, dto);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'DOT_KHAM')
  @Post(':id/gui-lich')
  guiLich(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: GuiLichDto) {
    return this.svc.guiLich(user, id, dto);
  }

  @Roles('VAN_THU', 'CHU_NHIEM')
  @Get(':id/lich')
  lich(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.lich(user, id);
  }

  @Roles('VAN_THU')
  @Get('lich/:id/danh-sach')
  danhSach(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.danhSach(user, id);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'LICH_DOT_KHAM')
  @Put('lich/:id')
  doiLich(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: DoiLichDto) {
    return this.svc.doiLich(user, id, dto);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'DOT_KHAM')
  @Put(':id')
  sua(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: CreateDotKhamDto) {
    return this.svc.sua(user, id, dto);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('XOA', 'DOT_KHAM')
  @Delete(':id')
  xoa(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.xoa(user, id);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'DOT_KHAM')
  @Post(':id/bat-dau')
  batDau(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.chuyen(user, id, 'DA_GUI', 'DANG_KHAM');
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'DOT_KHAM')
  @Post(':id/dong')
  dong(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.chuyen(user, id, 'DANG_KHAM', 'DA_DONG');
  }
}
