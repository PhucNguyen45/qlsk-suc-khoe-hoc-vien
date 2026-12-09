import { Body, Controller, Get, Patch, Post, Put, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateDonViDto, CreateTaiKhoanDto, SuaDonViDto, UpdateTaiKhoanDto } from './admin.dto';
import { CurrentUser, IdParam, Roles } from '../common/decorators';
import { PagingQuery } from '../common/paging';
import { GhiNhatKy } from '../common/nhat-ky';
import type { SessionUser } from '../db/session';

@Controller()
export class AdminController {
  constructor(private readonly svc: AdminService) {}

  // Danh mục đơn vị: mọi vai trò cần để đọc tên thay cho mã
  @Roles('QUAN_TRI', 'VAN_THU', 'CHU_NHIEM', 'BAC_SI', 'QUAN_Y_TD')
  @Get('don-vi')
  donVi(@CurrentUser() user: SessionUser) {
    return this.svc.donVi(user);
  }

  @Roles('QUAN_TRI')
  @GhiNhatKy('THEM', 'DON_VI')
  @Post('don-vi')
  taoDonVi(@CurrentUser() user: SessionUser, @Body() dto: CreateDonViDto) {
    return this.svc.taoDonVi(user, dto);
  }

  @Roles('QUAN_TRI')
  @GhiNhatKy('SUA', 'DON_VI')
  @Put('don-vi/:id')
  suaDonVi(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: SuaDonViDto) {
    return this.svc.suaDonVi(user, id, dto);
  }

  @Roles('QUAN_TRI')
  @Get('tai-khoan')
  list(@CurrentUser() user: SessionUser) {
    return this.svc.listTaiKhoan(user);
  }

  @Roles('QUAN_TRI')
  @GhiNhatKy('THEM', 'NGUOI_DUNG')
  @Post('tai-khoan')
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateTaiKhoanDto) {
    return this.svc.createTaiKhoan(user, dto);
  }

  @Roles('QUAN_TRI')
  @GhiNhatKy('SUA', 'NGUOI_DUNG')
  @Patch('tai-khoan/:id')
  update(@CurrentUser() user: SessionUser, @IdParam() id: number, @Body() dto: UpdateTaiKhoanDto) {
    return this.svc.updateTaiKhoan(user, id, dto);
  }

  @Roles('QUAN_TRI')
  @Get('nhat-ky')
  nhatKy(@CurrentUser() user: SessionUser, @Query() paging: PagingQuery) {
    return this.svc.nhatKy(user, paging);
  }
}
