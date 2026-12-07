import { Controller, Get, Query, ParseIntPipe } from '@nestjs/common';
import { Inject, Injectable, Module } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { CurrentUser, Roles } from '../common/decorators';

@Injectable()
export class BaoCaoService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  loaiSucKhoe(user: SessionUser, idDk?: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('dk', sql.Int, idDk ?? null)
        .query(`SELECT * FROM dbo.v_BaoCao_LoaiSucKhoe WHERE (@dk IS NULL OR ID_DK = @dk) ORDER BY ID_DK, ID_TD, LoaiSucKhoe`);
      return r.recordset;
    });
  }

  nhomBenh(user: SessionUser, nam?: number, thang?: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('nam', sql.Int, nam ?? null)
        .input('thang', sql.Int, thang ?? null)
        .query(`
          SELECT * FROM dbo.v_BaoCao_NhomBenh
          WHERE (@nam IS NULL OR Nam = @nam) AND (@thang IS NULL OR Thang = @thang)
          ORDER BY Nam, Thang, NhomBenh`);
      return r.recordset;
    });
  }
}

@Controller('bao-cao')
export class BaoCaoController {
  constructor(private readonly svc: BaoCaoService) {}

  @Roles('CHU_NHIEM', 'VAN_THU')
  @Get('loai-suc-khoe')
  loai(@CurrentUser() user: SessionUser, @Query('idDk') idDk?: string) {
    return this.svc.loaiSucKhoe(user, idDk ? Number(idDk) : undefined);
  }

  @Roles('CHU_NHIEM', 'VAN_THU')
  @Get('nhom-benh')
  nhom(@CurrentUser() user: SessionUser, @Query('nam') nam?: string, @Query('thang') thang?: string) {
    return this.svc.nhomBenh(user, nam ? Number(nam) : undefined, thang ? Number(thang) : undefined);
  }
}

@Module({ controllers: [BaoCaoController], providers: [BaoCaoService] })
export class BaoCaoModule {}
