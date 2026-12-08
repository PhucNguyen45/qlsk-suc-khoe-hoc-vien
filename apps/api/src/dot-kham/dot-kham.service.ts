import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import type { CreateDotKhamDto, GuiLichDto } from './dot-kham.dto';

@Injectable()
export class DotKhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(
        `SELECT * FROM dbo.DOT_KHAM ORDER BY NgayBatDau DESC`,
      );
      return r.recordset;
    });
  }

  create(user: SessionUser, dto: CreateDotKhamDto) {
    if (dto.ngayKetThuc < dto.ngayBatDau) {
      throw new BadRequestException('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu');
    }
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('ten', sql.NVarChar(150), dto.tenDot)
        .input('loai', sql.VarChar(10), dto.loaiDot)
        .input('bd', sql.Date, dto.ngayBatDau)
        .input('kt', sql.Date, dto.ngayKetThuc)
        .input('han', sql.Date, dto.thoiHanXacNhan ?? null)
        .input('nguoi', sql.Int, user.idNd).query<{ ID_DK: number }>(`
          INSERT INTO dbo.DOT_KHAM (TenDot, LoaiDot, NgayBatDau, NgayKetThuc, ThoiHanXacNhan, ID_NguoiTao)
          OUTPUT inserted.ID_DK
          VALUES (@ten, @loai, @bd, @kt, @han, @nguoi)`);
      return { idDk: r.recordset[0].ID_DK };
    });
  }

  /** Gửi lịch cho các tiểu đoàn trong một transaction, rồi đánh dấu đợt đã gửi. */
  guiLich(user: SessionUser, idDk: number, dto: GuiLichDto) {
    return withSession(this.pool, user, async (tx) => {
      const dot = await new sql.Request(tx)
        .input('id', sql.Int, idDk)
        .query<{ TrangThai: string }>(
          `SELECT TrangThai FROM dbo.DOT_KHAM WITH (UPDLOCK, HOLDLOCK) WHERE ID_DK = @id`,
        );
      if (dot.recordset.length === 0) throw new NotFoundException('Không tìm thấy đợt khám');
      if (dot.recordset[0].TrangThai !== 'NHAP') {
        throw new ConflictException('Chỉ gửi lịch được cho đợt còn ở trạng thái nháp');
      }

      for (const item of dto.lich) {
        await new sql.Request(tx)
          .input('dk', sql.Int, idDk)
          .input('td', sql.Int, item.idTd)
          .input('gio', sql.DateTime2, new Date(item.ngayGioKham))
          .input('gui', sql.DateTime2, new Date()).query(`
            INSERT INTO dbo.LICH_DOT_KHAM (ID_DK, ID_TD, NgayGioKham, NgayGui)
            VALUES (@dk, @td, @gio, @gui)`);
      }
      await new sql.Request(tx)
        .input('id', sql.Int, idDk)
        .query(`UPDATE dbo.DOT_KHAM SET TrangThai = 'DA_GUI' WHERE ID_DK = @id`);
      return { idDk, soLich: dto.lich.length };
    });
  }
}
