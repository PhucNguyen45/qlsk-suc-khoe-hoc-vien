import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { DotKhamService } from './dot-kham.service';
import { LichService } from './lich.service';
import { CreateDotKhamDto, GuiLichDto } from './dot-kham.dto';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Controller('dot-kham')
export class DotKhamController {
  constructor(private readonly svc: DotKhamService) {}

  @Roles('VAN_THU', 'CHU_NHIEM')
  @Get()
  list(@CurrentUser() user: SessionUser) {
    return this.svc.list(user);
  }

  @Roles('VAN_THU')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateDotKhamDto) {
    return this.svc.create(user, dto);
  }

  @Roles('VAN_THU')
  @Post(':id/gui-lich')
  guiLich(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: GuiLichDto) {
    return this.svc.guiLich(user, id, dto);
  }
}

@Controller('lich')
export class LichController {
  constructor(private readonly svc: LichService) {}

  @Roles('QUAN_Y_TD')
  @Get('cua-toi')
  cuaToi(@CurrentUser() user: SessionUser) {
    return this.svc.cuaToi(user);
  }

  @Roles('QUAN_Y_TD')
  @Post(':id/xac-nhan')
  xacNhan(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number) {
    return this.svc.xacNhan(user, id);
  }
}
