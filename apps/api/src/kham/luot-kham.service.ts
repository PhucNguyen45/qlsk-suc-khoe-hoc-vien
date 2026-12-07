import { Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { assertCungHocVien } from '../common/ownership';
import type { CreateLuotKhamDto } from './luot-kham.dto';

@Injectable()
export class LuotKhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  create(user: SessionUser, dto: CreateLuotKhamDto) {
    return withSession(this.pool, user, async (tx) => {
      if (dto.idYc !== undefined) await assertCungHocVien(tx, 'YEU_CAU_KHAM', dto.idYc, dto.idHv);
      const r = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idYc', sql.Int, dto.idYc ?? null)
        .input('idBs', sql.Int, user.idNd)
        .input('loai', sql.VarChar(10), dto.loaiKham)
        .input('trieuChung', sql.NVarChar(500), dto.trieuChung ?? null)
        .input('nhom', sql.NVarChar(150), dto.nhomBenh ?? null)
        .input('chanDoan', sql.NVarChar(500), dto.chanDoan ?? null).query<{ ID_LK: number }>(`
          INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_YC, ID_BS, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
          OUTPUT inserted.ID_LK
          VALUES (@idHv, @idYc, @idBs, @loai, @trieuChung, @nhom, @chanDoan)`);
      return { idLk: r.recordset[0].ID_LK };
    });
  }
}
