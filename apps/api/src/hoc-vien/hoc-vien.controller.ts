import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { HocVienService } from './hoc-vien.service';
import { CreateHocVienDto, UpdateHocVienDto } from './hoc-vien.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { PagingQuery } from '../common/paging';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';

@Controller('hoc-vien')
export class HocVienController {
  constructor(private readonly svc: HocVienService) {}

  @Roles('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD')
  @Get()
  list(@CurrentUser() user: SessionUser, @Query() paging: PagingQuery, @Query('q') q?: string) {
    return this.svc.list(user, paging, q);
  }

  // Khai báo trước ':id' để "dem" không bị hiểu là mã học viên
  @Roles('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD')
  @Get('dem')
  dem(@CurrentUser() user: SessionUser, @Query('q') q?: string) {
    return this.svc.dem(user, q);
  }

  @Roles('VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD')
  @GhiNhatKy('XEM', 'HOC_VIEN')
  @Get(':id')
  detail(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.detail(user, id);
  }

  // Tiền sử khám chữa bệnh: chỉ người làm chuyên môn xem
  @Roles('BAC_SI', 'CHU_NHIEM')
  @GhiNhatKy('XEM', 'TIEN_SU')
  @Get(':id/tien-su')
  tienSu(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.tienSu(user, id);
  }

  // Quân y tiểu đoàn chỉ được đọc kết quả tóm tắt, không đọc hồ sơ bệnh (K2)
  @Roles('QUAN_Y_TD')
  @GhiNhatKy('XEM', 'KET_QUA_TOM_TAT')
  @Get(':id/ket-qua-tom-tat')
  ketQuaTomTat(@CurrentUser() user: SessionUser, @IdParam() id: number) {
    return this.svc.ketQuaTomTat(user, id);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('THEM', 'HOC_VIEN')
  @Post()
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateHocVienDto) {
    return this.svc.create(user, dto);
  }

  @Roles('VAN_THU')
  @GhiNhatKy('SUA', 'HOC_VIEN')
  @Put(':id')
  update(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: UpdateHocVienDto) {
    return this.svc.update(user, id, dto);
  }
}
