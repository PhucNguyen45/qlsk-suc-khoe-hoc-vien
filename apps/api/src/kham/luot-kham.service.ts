import { Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { assertCungHocVien } from '../common/ownership';
import { offsetOf, sapXep, tiengViet } from '../common/paging';
import type { CreateLuotKhamDto, LuotKhamQuery } from './luot-kham.dto';

const SAP = {
  ThoiDiem: 'l.ThoiDiem',
  HoTen: tiengViet('h.HoTen'),
  LoaiKham: 'l.LoaiKham',
  NhomBenh: tiengViet('l.NhomBenh'),
  ChanDoan: tiengViet('l.ChanDoan'),
  SoDonThuoc: 'SoDonThuoc',
  TenDonVi: tiengViet('dv.TenDV'),
  TenBacSi: tiengViet('bs.HoTen'),
};

@Injectable()
export class LuotKhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser, query: LuotKhamQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('hv', sql.Int, query.idHv ?? null)
        .input('yc', sql.Int, query.idYc ?? null)
        .input('lk', sql.Int, query.idLk ?? null)
        .input('off', sql.Int, offsetOf(query))
        .input('size', sql.Int, query.size).query(`
          SELECT l.ID_LK, l.ID_HV, h.HoTen, h.DiUng, l.ID_YC, l.ThoiDiem, l.LoaiKham,
                 l.TrieuChung, l.NhomBenh, l.ChanDoan, bs.HoTen AS TenBacSi,
                 (SELECT COUNT(*) FROM dbo.DON_THUOC AS t WHERE t.ID_LK = l.ID_LK) AS SoDonThuoc,
                 (SELECT COUNT(*) FROM dbo.GIAY_CHUYEN_TUYEN AS g
                   WHERE g.ID_LK = l.ID_LK AND g.TrangThai <> 'HUY') AS SoGiayChuyen,
                 dv.TenDV AS TenDonVi, y.NhietDo, y.Mach, y.HuyetAp
          FROM dbo.LUOT_KHAM AS l
          JOIN dbo.HOC_VIEN AS h ON h.ID_HV = l.ID_HV
          LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = l.ID_BS
          JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
          -- Sinh hiệu lấy từ giấy đề nghị khám của tiểu đoàn
          LEFT JOIN dbo.YEU_CAU_KHAM AS y ON y.ID_YC = l.ID_YC
          WHERE (@hv IS NULL OR l.ID_HV = @hv) AND (@yc IS NULL OR l.ID_YC = @yc)
            AND (@lk IS NULL OR l.ID_LK = @lk)
          ORDER BY ${sapXep(query, SAP, ['l.ThoiDiem DESC', 'l.ID_LK DESC'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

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
