import { Body, Controller, Post } from '@nestjs/common';
import { LuotKhamService } from './luot-kham.service';
import { CreateLuotKhamDto } from './luot-kham.dto';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Controller('luot-kham')
export class LuotKhamController {
  constructor(private readonly svc: LuotKhamService) {}

  @Roles('BAC_SI')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateLuotKhamDto) {
    return this.svc.create(user, dto);
  }
}
