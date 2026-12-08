import { Controller, Get } from '@nestjs/common';
import { CurrentUser, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';
import { CanhBaoService } from './canh-bao.service';

@Roles('CHU_NHIEM', 'BAC_SI')
@Controller('canh-bao')
export class CanhBaoController {
  constructor(private readonly svc: CanhBaoService) {}

  @Get()
  tongHop(@CurrentUser() user: SessionUser) {
    return this.svc.tongHop(user);
  }
}
