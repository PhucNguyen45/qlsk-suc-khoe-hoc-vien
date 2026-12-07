import { Body, Controller, Post } from '@nestjs/common';
import { DonThuocService } from './don-thuoc.service';
import { DonThuocDto } from './don-thuoc.dto';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Controller('don-thuoc')
export class DonThuocController {
  constructor(private readonly svc: DonThuocService) {}

  @Roles('BAC_SI')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: DonThuocDto) {
    return this.svc.create(user, dto);
  }
}
