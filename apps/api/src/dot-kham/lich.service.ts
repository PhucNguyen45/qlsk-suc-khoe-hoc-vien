import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';

@Injectable()
export class LichService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  /** Lịch của chính tiểu đoàn người dùng (RLS và điều kiện ID_TD đều áp dụng). */
  cuaToi(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('td', sql.Int, user.idTd)
        .query(`SELECT * FROM dbo.v_TD_LichDotKham WHERE ID_TD = @td ORDER BY NgayGioKham DESC`);
      return r.recordset;
    });
  }

  /** Quân y tiểu đoàn xác nhận lịch; thủ tục kiểm tra quyền và trạng thái. */
  xacNhan(user: SessionUser, idLich: number) {
    return withSession(this.pool, user, async (tx) => {
      const exists = await new sql.Request(tx)
        .input('id', sql.Int, idLich)
        .query(`SELECT 1 AS ok FROM dbo.v_TD_LichDotKham WHERE ID_LICH = @id`);
      if (exists.recordset.length === 0) throw new NotFoundException('Không tìm thấy lịch khám');

      await new sql.Request(tx)
        .input('ID_LICH', sql.Int, idLich)
        .input('ID_ND', sql.Int, user.idNd)
        .execute('dbo.usp_XacNhanLichDot');
      return { idLich, trangThaiXacNhan: 'DA_XAC_NHAN' };
    });
  }
}
