import { Controller, Get, Post, Query } from '@nestjs/common';
import { BaoCaoService } from './bao-cao.service';
import { LoaiSucKhoeQuery, NhomBenhQuery, TongHopQuery } from './bao-cao.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import type { SessionUser } from '../db/session';

@Roles('CHU_NHIEM', 'VAN_THU')
@Controller('bao-cao')
export class BaoCaoController {
  constructor(private readonly svc: BaoCaoService) {}

  @Get('loai-suc-khoe')
  loaiSucKhoe(@CurrentUser() user: SessionUser, @Query() query: LoaiSucKhoeQuery) {
    return this.svc.loaiSucKhoe(user, query);
  }

  @Get('ca-dieu-tri')
  caDieuTri(@CurrentUser() user: SessionUser) {
    return this.svc.caDieuTri(user);
  }

  @Get('tong-hop')
  tongHop(@CurrentUser() user: SessionUser, @Query() query: TongHopQuery) {
    return this.svc.tongHop(user, query.idDk);
  }

  @Roles('CHU_NHIEM')
  @Post('tong-hop/:id/duyet')
  duyet(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.duyet(user, id);
  }

  @Get('nhom-benh')
  nhomBenh(@CurrentUser() user: SessionUser, @Query() query: NhomBenhQuery) {
    return this.svc.nhomBenh(user, query);
  }
}
