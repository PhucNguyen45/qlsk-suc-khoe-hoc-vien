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
import { assertCungHocVien } from '../common/ownership';
import { offsetOf, sapXep, tiengViet } from '../common/paging';
import type {
  ChuyenTuyenQuery,
  CreateGiayDto,
  KetQuaChuyenDto,
  SuaGiayDto,
  TrangThaiGct,
} from './chuyen-tuyen.dto';

// GIAY_CHUYEN_TUYEN không có cột kết quả: kết quả tuyến trên được ghi thành một lượt khám,
// mở đầu bằng nhãn chứa số giấy để nối lại với giấy chuyển.
const NHAN = `N'[Kết quả chuyển tuyến ' + g.SoGiay + N']'`;

const TRUY_VAN = `
  SELECT g.ID_GCT, g.SoGiay, g.ID_HV, h.HoTen, h.CapBac, h.NgaySinh, h.SoBHYT, dv.TenDV AS TenDonVi,
         g.ID_LK, g.ID_BA, g.NgayViet, g.NoiChuyenDen, g.LyDoChuyen, g.TinhTrangHienTai,
         g.PhuongTien, g.TrangThai, '********' + RIGHT(h.SoCCCD, 4) AS SoCCCDChe,
         bs.HoTen AS TenBacSiDeNghi, cn.HoTen AS TenNguoiDuyet,
         nl.HoTen AS TenNguoiLap, kq.ChanDoan AS KetQuaChanDoan,
         LTRIM(STUFF(kq.TrieuChung, 1, LEN(${NHAN}), N'')) AS KetQuaLoiDan
  FROM dbo.GIAY_CHUYEN_TUYEN AS g
  JOIN dbo.HOC_VIEN AS h ON h.ID_HV = g.ID_HV
  JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
  LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = g.ID_BS_DeNghi
  LEFT JOIN dbo.NGUOI_DUNG AS cn ON cn.ID_ND = g.ID_CN_Duyet
  LEFT JOIN dbo.NGUOI_DUNG AS nl ON nl.ID_ND = g.ID_NguoiLap
  OUTER APPLY (
    SELECT TOP 1 l.ChanDoan, l.TrieuChung FROM dbo.LUOT_KHAM AS l
    WHERE l.ID_HV = g.ID_HV AND CHARINDEX(${NHAN}, l.TrieuChung) = 1
    ORDER BY l.ID_LK DESC) AS kq`;

// Số giấy có dạng CT-năm-mã nên sắp theo mã giấy
const SAP = {
  SoGiay: 'g.ID_GCT',
  HoTen: tiengViet('h.HoTen'),
  NgayViet: 'g.NgayViet',
  NoiChuyenDen: tiengViet('g.NoiChuyenDen'),
  LyDoChuyen: tiengViet('g.LyDoChuyen'),
  TrangThai: 'g.TrangThai',
};

@Injectable()
export class ChuyenTuyenService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser, query: ChuyenTuyenQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('tt', sql.VarChar(15), query.trangThai ?? null)
        .input('off', sql.Int, offsetOf(query))
        .input('size', sql.Int, query.size).query(`
          ${TRUY_VAN}
          WHERE (@tt IS NULL OR g.TrangThai = @tt)
          ORDER BY ${sapXep(query, SAP, ['g.ID_GCT DESC'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  detail(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(`${TRUY_VAN} WHERE g.ID_GCT = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy giấy chuyển tuyến');
      return r.recordset[0];
    });
  }

  /** Lượt khám và bệnh án của học viên để gắn vào giấy; không trả chẩn đoán. */
  nguon(user: SessionUser, idHv: number) {
    return withSession(this.pool, user, async (tx) => {
      const lk = await new sql.Request(tx).input('hv', sql.Int, idHv).query(`
        SELECT TOP 20 ID_LK, ThoiDiem FROM dbo.LUOT_KHAM WHERE ID_HV = @hv ORDER BY ThoiDiem DESC`);
      const ba = await new sql.Request(tx).input('hv', sql.Int, idHv).query(`
        SELECT ID_BA, NgayVaoVien, TrangThai FROM dbo.BENH_AN
        WHERE ID_HV = @hv ORDER BY NgayVaoVien DESC`);
      return { luotKham: lk.recordset, benhAn: ba.recordset };
    });
  }

  create(user: SessionUser, dto: CreateGiayDto) {
    if (dto.idLk === undefined && dto.idBa === undefined) {
      throw new BadRequestException('Giấy chuyển tuyến phải gắn với một lượt khám hoặc bệnh án');
    }
    return withSession(this.pool, user, async (tx) => {
      if (dto.idLk !== undefined) await assertCungHocVien(tx, 'LUOT_KHAM', dto.idLk, dto.idHv);
      if (dto.idBa !== undefined) await assertCungHocVien(tx, 'BENH_AN', dto.idBa, dto.idHv);
      // Bác sĩ đề nghị: người lập nếu là bác sĩ, nếu văn thư lập thì lấy bác sĩ của hồ sơ nguồn
      const r = await new sql.Request(tx)
        .input('hv', sql.Int, dto.idHv)
        .input('lk', sql.Int, dto.idLk ?? null)
        .input('ba', sql.Int, dto.idBa ?? null)
        .input('noi', sql.NVarChar(100), dto.noiChuyenDen)
        .input('ly', sql.NVarChar(500), dto.lyDoChuyen)
        .input('tt', sql.NVarChar(500), dto.tinhTrangHienTai ?? null)
        .input('pt', sql.NVarChar(100), dto.phuongTien ?? null)
        .input('bs', sql.Int, user.vaiTro === 'BAC_SI' ? user.idNd : null)
        .input('nl', sql.Int, user.idNd).query<{ ID_GCT: number }>(`
          DECLARE @bsDeNghi INT = COALESCE(@bs,
            (SELECT ID_BS_Mo FROM dbo.BENH_AN WHERE ID_BA = @ba),
            (SELECT ID_BS FROM dbo.LUOT_KHAM WHERE ID_LK = @lk));
          DECLARE @moi TABLE (ID_GCT INT);
          INSERT INTO dbo.GIAY_CHUYEN_TUYEN
            (SoGiay, ID_HV, ID_LK, ID_BA, NgayViet, NoiChuyenDen, LyDoChuyen, TinhTrangHienTai,
             PhuongTien, ID_BS_DeNghi, ID_NguoiLap)
          OUTPUT inserted.ID_GCT INTO @moi
          VALUES (LEFT(REPLACE(CONVERT(VARCHAR(36), NEWID()), '-', ''), 30), @hv, @lk, @ba,
                  CAST(SYSDATETIME() AS DATE), @noi, @ly, @tt, @pt, @bsDeNghi, @nl);
          UPDATE dbo.GIAY_CHUYEN_TUYEN
          SET SoGiay = CONCAT('CT-', YEAR(NgayViet), '-', ID_GCT)
          WHERE ID_GCT = (SELECT ID_GCT FROM @moi);
          SELECT ID_GCT FROM @moi;`);
      return { idGct: r.recordset[0].ID_GCT };
    });
  }

  sua(user: SessionUser, id: number, dto: SuaGiayDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('noi', sql.NVarChar(100), dto.noiChuyenDen)
        .input('ly', sql.NVarChar(500), dto.lyDoChuyen)
        .input('tt', sql.NVarChar(500), dto.tinhTrangHienTai ?? null)
        .input('pt', sql.NVarChar(100), dto.phuongTien ?? null).query(`
          UPDATE dbo.GIAY_CHUYEN_TUYEN
          SET NoiChuyenDen = @noi, LyDoChuyen = @ly, TinhTrangHienTai = @tt, PhuongTien = @pt
          WHERE ID_GCT = @id AND TrangThai = 'CHO_DUYET'`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Chỉ sửa được giấy đang chờ duyệt');
      }
      return { idGct: id };
    });
  }

  duyet(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      await this.chuyen(tx, id, 'CHO_DUYET', 'DA_DUYET', user.idNd);
      return { idGct: id, trangThai: 'DA_DUYET' };
    });
  }

  huy(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      await this.chuyen(tx, id, 'CHO_DUYET', 'HUY');
      return { idGct: id, trangThai: 'HUY' };
    });
  }

  /** Học viên đã rời Bệnh xá: bệnh án đang điều trị (nếu có) đóng theo. */
  daChuyen(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      await this.chuyen(tx, id, 'DA_DUYET', 'DA_CHUYEN');
      await new sql.Request(tx).input('id', sql.Int, id).query(`
        UPDATE b
        SET TrangThai = 'DA_CHUYEN_TUYEN', NgayRaVien = SYSDATETIME(),
            TinhTrangRaVien = N'Chuyển tuyến'
        FROM dbo.BENH_AN AS b
        JOIN dbo.GIAY_CHUYEN_TUYEN AS g ON g.ID_BA = b.ID_BA
        WHERE g.ID_GCT = @id AND b.TrangThai = 'DANG_DIEU_TRI'`);
      return { idGct: id, trangThai: 'DA_CHUYEN' };
    });
  }

  ketQua(user: SessionUser, id: number, dto: KetQuaChuyenDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.chuyen(tx, id, 'DA_CHUYEN', 'HOAN_THANH');
      await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('bs', sql.Int, user.vaiTro === 'BAC_SI' ? user.idNd : null)
        .input('cd', sql.NVarChar(500), dto.chanDoan)
        .input('dan', sql.NVarChar(400), dto.loiDan ?? '')
        .input('nhom', sql.NVarChar(150), dto.nhomBenh ?? null).query(`
          INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_BS, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
          SELECT g.ID_HV, ISNULL(@bs, g.ID_BS_DeNghi), 'NGOAI_TRU',
                 LEFT(${NHAN} + N' ' + @dan, 500), @nhom, @cd
          FROM dbo.GIAY_CHUYEN_TUYEN AS g WHERE g.ID_GCT = @id`);
      return { idGct: id, trangThai: 'HOAN_THANH' };
    });
  }

  /** Đổi trạng thái chỉ khi giấy đang đúng trạng thái trước đó. */
  private async chuyen(
    tx: sql.Transaction,
    id: number,
    tu: TrangThaiGct,
    den: TrangThaiGct,
    idDuyet: number | null = null,
  ): Promise<void> {
    const r = await new sql.Request(tx)
      .input('id', sql.Int, id)
      .input('tu', sql.VarChar(15), tu)
      .input('den', sql.VarChar(15), den)
      .input('cn', sql.Int, idDuyet).query(`
        UPDATE dbo.GIAY_CHUYEN_TUYEN
        SET TrangThai = @den, ID_CN_Duyet = ISNULL(@cn, ID_CN_Duyet)
        WHERE ID_GCT = @id AND TrangThai = @tu`);
    if (r.rowsAffected[0] === 0) {
      throw new ConflictException(
        'Giấy chuyển tuyến không ở trạng thái phù hợp hoặc không tồn tại',
      );
    }
  }
}
