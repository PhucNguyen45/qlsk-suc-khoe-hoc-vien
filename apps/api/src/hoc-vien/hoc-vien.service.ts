import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { offsetOf, type PagingQuery } from '../common/paging';
import type { CreateHocVienDto } from './hoc-vien.dto';

// Cột trả ra. Số CCCD không trả ra ngoài API trong bản demo.
const COLS_TONG = 'ID_HV, HoTen, NgaySinh, GioiTinh, CapBac, ID_DV, ID_TD, SoBHYT, SDT, DiUng';

@Injectable()
export class HocVienService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  /** Quân y tiểu đoàn đọc v_TD_HocVien (chỉ 4 cột). Vai trò khác đọc HOC_VIEN. */
  list(user: SessionUser, paging: PagingQuery, q?: string) {
    return withSession(this.pool, user, async (tx) => {
      const isQytd = user.vaiTro === 'QUAN_Y_TD';
      const table = isQytd ? 'dbo.v_TD_HocVien' : 'dbo.HOC_VIEN';
      const cols = isQytd ? 'ID_HV, HoTen, ID_DV, ID_TD' : COLS_TONG;
      const r = await new sql.Request(tx)
        .input('q', sql.NVarChar(100), q ? `%${q}%` : null)
        .input('off', sql.Int, offsetOf(paging))
        .input('size', sql.Int, paging.size)
        .query(`
          SELECT ${cols} FROM ${table}
          WHERE (@q IS NULL OR HoTen LIKE @q)
          ORDER BY HoTen, ID_HV
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  detail(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const isQytd = user.vaiTro === 'QUAN_Y_TD';
      const table = isQytd ? 'dbo.v_TD_HocVien' : 'dbo.HOC_VIEN';
      const cols = isQytd ? 'ID_HV, HoTen, ID_DV, ID_TD' : COLS_TONG;
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(`SELECT ${cols} FROM ${table} WHERE ID_HV = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy học viên');
      return r.recordset[0];
    });
  }

  create(user: SessionUser, dto: CreateHocVienDto) {
    return withSession(this.pool, user, async (tx) => {
      // Lớp/đại đội phải thuộc đúng tiểu đoàn đã chọn (schema không kiểm tra việc này)
      const check = await new sql.Request(tx)
        .input('dv', sql.Int, dto.idDv)
        .input('td', sql.Int, dto.idTd)
        .query(`
          SELECT 1 AS ok
          FROM dbo.DON_VI d
          LEFT JOIN dbo.DON_VI p ON p.ID_DV = d.ID_DV_Cha
          LEFT JOIN dbo.DON_VI g ON g.ID_DV = p.ID_DV_Cha
          WHERE d.ID_DV = @dv AND @td IN (d.ID_DV, p.ID_DV, g.ID_DV)
            AND EXISTS (SELECT 1 FROM dbo.DON_VI t WHERE t.ID_DV = @td AND t.CapDV = 'TIEU_DOAN')`);
      if (check.recordset.length === 0) {
        throw new BadRequestException('Đơn vị không thuộc tiểu đoàn đã chọn');
      }

      const r = await new sql.Request(tx)
        .input('hoTen', sql.NVarChar(100), dto.hoTen)
        .input('ngaySinh', sql.Date, dto.ngaySinh)
        .input('gioiTinh', sql.VarChar(3), dto.gioiTinh)
        .input('capBac', sql.NVarChar(30), dto.capBac ?? null)
        .input('idDv', sql.Int, dto.idDv)
        .input('idTd', sql.Int, dto.idTd)
        .input('cccd', sql.Char(12), dto.soCCCD)
        .input('bhyt', sql.VarChar(15), dto.soBHYT ?? null)
        .input('sdt', sql.VarChar(15), dto.sdt ?? null)
        .input('diUng', sql.NVarChar(200), dto.diUng ?? null)
        .query<{ ID_HV: number }>(`
          INSERT INTO dbo.HOC_VIEN (HoTen, NgaySinh, GioiTinh, CapBac, ID_DV, ID_TD, SoCCCD, SoBHYT, SDT, DiUng)
          OUTPUT inserted.ID_HV
          VALUES (@hoTen, @ngaySinh, @gioiTinh, @capBac, @idDv, @idTd, @cccd, @bhyt, @sdt,
                  ISNULL(@diUng, N'Không'))`);
      return { idHv: r.recordset[0].ID_HV };
    });
  }
}
