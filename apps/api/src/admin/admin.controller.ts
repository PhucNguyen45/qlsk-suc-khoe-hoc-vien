import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateTaiKhoanDto, UpdateTaiKhoanDto } from './admin.dto';
import { CurrentUser, Roles } from '../common/decorators';
import { PagingQuery } from '../common/paging';
import type { SessionUser } from '../db/session';

@Controller()
export class AdminController {
  constructor(private readonly svc: AdminService) {}

  @Roles('QUAN_TRI', 'VAN_THU', 'CHU_NHIEM')
  @Get('don-vi')
  donVi(@CurrentUser() user: SessionUser) {
    return this.svc.donVi(user);
  }

  @Roles('QUAN_TRI')
  @Get('tai-khoan')
  list(@CurrentUser() user: SessionUser) {
    return this.svc.listTaiKhoan(user);
  }

  @Roles('QUAN_TRI')
  @Post('tai-khoan')
  create(@CurrentUser() user: SessionUser, @Body() dto: CreateTaiKhoanDto) {
    return this.svc.createTaiKhoan(user, dto);
  }

  @Roles('QUAN_TRI')
  @Patch('tai-khoan/:id')
  update(@CurrentUser() user: SessionUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaiKhoanDto) {
    return this.svc.updateTaiKhoan(user, id, dto);
  }

  @Roles('QUAN_TRI')
  @Get('nhat-ky')
  nhatKy(@CurrentUser() user: SessionUser, @Query() paging: PagingQuery) {
    return this.svc.nhatKy(user, paging.page, paging.size);
  }
}
