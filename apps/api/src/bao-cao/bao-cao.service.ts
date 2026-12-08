import { Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import type { LoaiSucKhoeQuery, NhomBenhQuery } from './bao-cao.dto';

@Injectable()
export class BaoCaoService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  loaiSucKhoe(user: SessionUser, { idDk }: LoaiSucKhoeQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).input('dk', sql.Int, idDk ?? null).query(`
        SELECT * FROM dbo.v_BaoCao_LoaiSucKhoe
        WHERE (@dk IS NULL OR ID_DK = @dk)
        ORDER BY ID_DK, ID_TD, LoaiSucKhoe`);
      return r.recordset;
    });
  }

  /** Ca đang điều trị theo đơn vị và nhóm bệnh; không trả chẩn đoán. */
  caDieuTri(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`
        SELECT b.ID_BA, h.ID_HV, h.HoTen, h.ID_TD, td.TenDV AS TenTieuDoan, b.NhomBenhChinh,
               b.NgayVaoVien, DATEDIFF(day, b.NgayVaoVien, SYSDATETIME()) AS SoNgay
        FROM dbo.BENH_AN AS b
        JOIN dbo.HOC_VIEN AS h ON h.ID_HV = b.ID_HV
        JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
        WHERE b.TrangThai = 'DANG_DIEU_TRI'
        ORDER BY td.TenDV, b.NhomBenhChinh, b.NgayVaoVien`);
      return r.recordset;
    });
  }

  nhomBenh(user: SessionUser, { nam, thang }: NhomBenhQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('nam', sql.Int, nam ?? null)
        .input('thang', sql.Int, thang ?? null).query(`
          SELECT * FROM dbo.v_BaoCao_NhomBenh
          WHERE (@nam IS NULL OR Nam = @nam) AND (@thang IS NULL OR Thang = @thang)
          ORDER BY Nam, Thang, NhomBenh`);
      return r.recordset;
    });
  }
}
