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
import type { CreateDotKhamDto, DoiLichDto, GuiLichDto } from './dot-kham.dto';

@Injectable()
export class DotKhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(
        `SELECT d.*,
                (SELECT COUNT(*) FROM dbo.LICH_DOT_KHAM AS l WHERE l.ID_DK = d.ID_DK) AS SoLich,
                (SELECT COUNT(*) FROM dbo.LICH_DOT_KHAM AS l
                  WHERE l.ID_DK = d.ID_DK AND l.TrangThaiXacNhan = 'DA_XAC_NHAN') AS SoXacNhan
         FROM dbo.DOT_KHAM AS d
         /* Bảng không có cột ngày tạo: mã tự tăng cho biết thứ tự lập */
         ORDER BY d.ID_DK DESC`,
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

  /** Sửa kế hoạch khi đợt còn nháp (chưa tiểu đoàn nào nhận lịch). */
  sua(user: SessionUser, idDk: number, dto: CreateDotKhamDto) {
    if (dto.ngayKetThuc < dto.ngayBatDau) {
      throw new BadRequestException('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu');
    }
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idDk)
        .input('ten', sql.NVarChar(150), dto.tenDot)
        .input('loai', sql.VarChar(10), dto.loaiDot)
        .input('bd', sql.Date, dto.ngayBatDau)
        .input('kt', sql.Date, dto.ngayKetThuc)
        .input('han', sql.Date, dto.thoiHanXacNhan ?? null).query(`
          UPDATE dbo.DOT_KHAM SET TenDot = @ten, LoaiDot = @loai, NgayBatDau = @bd,
                 NgayKetThuc = @kt, ThoiHanXacNhan = @han
          WHERE ID_DK = @id AND TrangThai = 'NHAP'`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Chỉ sửa được đợt còn ở trạng thái nháp');
      }
      return { idDk };
    });
  }

  /** Chỉ đợt nháp: chưa tiểu đoàn nào nhận lịch nên chưa có gì gắn vào đợt. */
  xoa(user: SessionUser, idDk: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idDk)
        .query(`DELETE FROM dbo.DOT_KHAM WHERE ID_DK = @id AND TrangThai = 'NHAP'`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Chỉ xóa được đợt còn ở trạng thái nháp');
      }
      return { idDk };
    });
  }

  /** Đổi trạng thái chỉ khi đợt đang đúng trạng thái liền trước. */
  chuyen(user: SessionUser, idDk: number, tu: string, den: string) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idDk)
        .input('tu', sql.VarChar(15), tu)
        .input('den', sql.VarChar(15), den)
        .query(`UPDATE dbo.DOT_KHAM SET TrangThai = @den WHERE ID_DK = @id AND TrangThai = @tu`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Đợt khám không ở trạng thái phù hợp');
      }
      return { idDk, trangThai: den };
    });
  }

  /** Lịch của từng tiểu đoàn trong đợt và tình trạng xác nhận. */
  lich(user: SessionUser, idDk: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).input('id', sql.Int, idDk).query(`
        SELECT l.ID_LICH, l.ID_TD, td.TenDV AS TenTieuDoan, l.NgayGioKham, l.TrangThaiXacNhan,
               l.NgayGui, l.NgayXacNhan, u.HoTen AS TenNguoiXacNhan
        FROM dbo.LICH_DOT_KHAM AS l
        JOIN dbo.DON_VI AS td ON td.ID_DV = l.ID_TD
        LEFT JOIN dbo.NGUOI_DUNG AS u ON u.ID_ND = l.ID_NguoiXacNhan
        WHERE l.ID_DK = @id ORDER BY l.ID_TD`);
      return r.recordset;
    });
  }

  /** Học viên của tiểu đoàn trong một lịch, để in thông báo (MB01). */
  danhSach(user: SessionUser, idLich: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).input('id', sql.Int, idLich).query(`
        SELECT h.HoTen, h.CapBac, dv.TenDV AS TenDonVi
        FROM dbo.LICH_DOT_KHAM AS l
        JOIN dbo.HOC_VIEN AS h ON h.ID_TD = l.ID_TD
        JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
        WHERE l.ID_LICH = @id ORDER BY h.ID_DV, h.HoTen`);
      return r.recordset;
    });
  }

  /** Đổi giờ khám: tiểu đoàn phải xác nhận lại giờ mới. */
  doiLich(user: SessionUser, idLich: number, dto: DoiLichDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idLich)
        .input('gio', sql.DateTime2, new Date(dto.ngayGioKham))
        .input('gui', sql.DateTime2, new Date()).query(`
          UPDATE l SET NgayGioKham = @gio, NgayGui = @gui, TrangThaiXacNhan = 'CHO_XAC_NHAN',
                 NgayXacNhan = NULL, ID_NguoiXacNhan = NULL
          FROM dbo.LICH_DOT_KHAM AS l
          JOIN dbo.DOT_KHAM AS d ON d.ID_DK = l.ID_DK
          WHERE l.ID_LICH = @id AND d.TrangThai <> 'DA_DONG'`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Không đổi được giờ: lịch không tồn tại hoặc đợt đã đóng');
      }
      return { idLich };
    });
  }
}
