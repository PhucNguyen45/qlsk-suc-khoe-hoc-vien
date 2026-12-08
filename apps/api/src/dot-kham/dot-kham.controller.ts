import { Body, Controller, Get, Post } from '@nestjs/common';
import { DotKhamService } from './dot-kham.service';
import { CreateDotKhamDto, GuiLichDto } from './dot-kham.dto';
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
}
