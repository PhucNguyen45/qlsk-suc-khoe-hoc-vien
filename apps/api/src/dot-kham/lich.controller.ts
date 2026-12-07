import { Controller, Get, Post } from '@nestjs/common';
import { LichService } from './lich.service';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Roles('QUAN_Y_TD')
@Controller('lich')
export class LichController {
  constructor(private readonly svc: LichService) {}

  @Get('cua-toi')
  cuaToi(@CurrentUser() user: SessionUser) {
    return this.svc.cuaToi(user);
  }

  @Post(':id/xac-nhan')
  xacNhan(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.xacNhan(user, id);
  }
}
