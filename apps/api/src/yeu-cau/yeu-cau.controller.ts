import { Body, Controller, Get, Patch, Post, Put, Query } from '@nestjs/common';
import { YeuCauService } from './yeu-cau.service';
import {
  BoSungYeuCauDto,
  CreateYeuCauDto,
  KetQuaTomTatDto,
  TrangThaiYeuCauDto,
} from './yeu-cau.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { PagingQuery } from '../common/paging';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';

@Controller('yeu-cau')
export class YeuCauController {
  constructor(private readonly svc: YeuCauService) {}

  @Roles('QUAN_Y_TD')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateYeuCauDto) {
    return this.svc.create(user, dto);
  }

  @Roles('QUAN_Y_TD', 'BAC_SI')
  @Get()
  list(
    @CurrentUser() user: SessionUser,
    @Query() paging: PagingQuery,
    @Query('trangThai') tt?: string,
  ) {
    return this.svc.list(user, paging, tt);
  }

  // Khai báo trước ':id' để "theo-doi" không bị hiểu là mã yêu cầu
  @Roles('QUAN_Y_TD')
  @Get('theo-doi')
  theoDoi(@CurrentUser() user: SessionUser) {
    return this.svc.theoDoi(user);
  }

  @Roles('QUAN_Y_TD')
  @GhiNhatKy('SUA', 'YEU_CAU_KHAM')
  @Put(':id')
  boSung(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: BoSungYeuCauDto) {
    return this.svc.boSung(user, id, dto);
  }

  @Roles('QUAN_Y_TD', 'BAC_SI')
  @GhiNhatKy('XEM', 'YEU_CAU_KHAM')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.detail(user, id);
  }

  @Roles('QUAN_Y_TD', 'BAC_SI')
  @Patch(':id/trang-thai')
  changeStatus(
    @CurrentUser() user: SessionUser,
    @IdParam() id: number,
    @Body() dto: TrangThaiYeuCauDto,
  ) {
    return this.svc.changeStatus(user, id, dto);
  }

  @Roles('BAC_SI')
  @Post(':id/ket-qua')
  ketQua(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: KetQuaTomTatDto) {
    return this.svc.ketQuaTomTat(user, id, dto);
  }

  @Roles('QUAN_Y_TD', 'BAC_SI')
  @Get(':id/ket-qua')
  getKetQua(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.getKetQua(user, id);
  }
}
