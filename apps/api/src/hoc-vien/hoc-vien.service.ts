import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { offsetOf, sapXep, tiengViet, type PagingQuery } from '../common/paging';
import type { CreateHocVienDto, UpdateHocVienDto } from './hoc-vien.dto';

/** Quân y tiểu đoàn đọc v_TD_HocVien; vai trò khác đọc HOC_VIEN. Số CCCD đầy đủ không trả ra API. */
function nguon(user: SessionUser): { from: string; cols: string } {
  return user.vaiTro === 'QUAN_Y_TD'
    ? { from: 'dbo.v_TD_HocVien', cols: 'ID_HV, HoTen, ID_DV, ID_TD' }
    : {
        from: 'dbo.HOC_VIEN',
        cols: 'ID_HV, HoTen, NgaySinh, GioiTinh, CapBac, ID_DV, ID_TD, SoBHYT, SDT, DiUng',
      };
}

// Quân y tiểu đoàn chỉ được sắp theo những cột view của họ có
const SAP_CHUNG = {
  ID_HV: 'ID_HV',
  HoTen: tiengViet('HoTen'),
  ID_DV: 'ID_DV',
  ID_TD: 'ID_TD',
};

const SAP_DAY_DU = {
  ...SAP_CHUNG,
  NgaySinh: 'NgaySinh',
  GioiTinh: 'GioiTinh',
  CapBac: tiengViet('CapBac'),
  DiUng: tiengViet('DiUng'),
};

/** Chi tiết hồ sơ hiện 4 số cuối CCCD (K5); view của quân y tiểu đoàn không có cột này. */
const cheCccd = (user: SessionUser) =>
  user.vaiTro === 'QUAN_Y_TD' ? '' : `, '********' + RIGHT(SoCCCD, 4) AS SoCCCDChe`;

/**
 * Bác sĩ chỉ cần hồ sơ của người mình đang phải xử lý: có yêu cầu khám, bệnh án, phiếu
 * hoặc giấy chuyển tuyến còn mở, hoặc vừa khám trong 24 giờ.
 */
const DANG_DUOC_CHAM_SOC = `
  EXISTS (SELECT 1 FROM dbo.YEU_CAU_KHAM WHERE ID_HV = @hv
            AND TrangThai IN ('DA_GUI', 'DA_TIEP_NHAN', 'DANG_KHAM'))
  OR EXISTS (SELECT 1 FROM dbo.BENH_AN WHERE ID_HV = @hv AND TrangThai = 'DANG_DIEU_TRI')
  OR EXISTS (SELECT 1 FROM dbo.PHIEU_KHAM WHERE ID_HV = @hv
               AND TrangThai IN ('DANG_KHAM', 'TRA_LAI'))
  OR EXISTS (SELECT 1 FROM dbo.GIAY_CHUYEN_TUYEN WHERE ID_HV = @hv
               AND TrangThai IN ('CHO_DUYET', 'DA_DUYET', 'DA_CHUYEN'))
  OR EXISTS (SELECT 1 FROM dbo.LUOT_KHAM WHERE ID_HV = @hv
               AND ThoiDiem >= DATEADD(hour, -24, SYSDATETIME()))`;

@Injectable()
export class HocVienService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser, paging: PagingQuery, q?: string) {
    return withSession(this.pool, user, async (tx) => {
      const { from, cols } = nguon(user);
      const r = await new sql.Request(tx)
        .input('q', sql.NVarChar(100), q ? `%${q}%` : null)
        .input('off', sql.Int, offsetOf(paging))
        .input('size', sql.Int, paging.size).query(`
          SELECT ${cols} FROM ${from}
          WHERE (@q IS NULL OR HoTen LIKE @q)
          ORDER BY ${sapXep(paging, user.vaiTro === 'QUAN_Y_TD' ? SAP_CHUNG : SAP_DAY_DU, ['HoTen', 'ID_HV'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  /** Tổng số học viên khớp từ khóa, trong phạm vi của người hỏi. */
  dem(user: SessionUser, q?: string) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('q', sql.NVarChar(100), q ? `%${q}%` : null)
        .query<{ tong: number }>(
          `SELECT COUNT(*) AS tong FROM ${nguon(user).from} WHERE (@q IS NULL OR HoTen LIKE @q)`,
        );
      return r.recordset[0];
    });
  }

  detail(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const { from, cols } = nguon(user);
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(`SELECT ${cols}${cheCccd(user)} FROM ${from} WHERE ID_HV = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy học viên');
      return r.recordset[0];
    });
  }

  /** Các lần khám, bệnh án đã có và phiếu khám định kỳ đã duyệt gần nhất. */
  tienSu(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const req = () => new sql.Request(tx).input('hv', sql.Int, id);
      if (user.vaiTro === 'BAC_SI') {
        const dang = await req().query(`SELECT 1 AS ok WHERE ${DANG_DUOC_CHAM_SOC}`);
        if (dang.recordset.length === 0) {
          throw new ForbiddenException('Chỉ xem được tiền sử của người đang được khám, điều trị');
        }
      }
      const lk = await req().query(`
        SELECT TOP 30 l.ID_LK, l.ThoiDiem, l.LoaiKham, l.NhomBenh, l.ChanDoan,
          (SELECT STRING_AGG(c.TenThuoc, N', ')
             FROM dbo.DON_THUOC AS t
             JOIN dbo.CHI_TIET_DON_THUOC AS c ON c.ID_DT = t.ID_DT
            WHERE t.ID_LK = l.ID_LK) AS Thuoc
        FROM dbo.LUOT_KHAM AS l WHERE l.ID_HV = @hv ORDER BY l.ThoiDiem DESC`);
      const ba = await req().query(`
        SELECT ID_BA, NgayVaoVien, NgayRaVien, ChanDoanVaoVien, ChanDoanRaVien, TrangThai
        FROM dbo.BENH_AN WHERE ID_HV = @hv ORDER BY NgayVaoVien DESC`);
      const pk = await req().query(`
        SELECT TOP 1 NgayKham, LoaiSucKhoe, KetLuan FROM dbo.PHIEU_KHAM
        WHERE ID_HV = @hv AND TrangThai = 'DA_DUYET' ORDER BY NgayKham DESC`);
      const giay = await req().query(`
        SELECT SoGiay, NgayViet, NoiChuyenDen, LyDoChuyen, TrangThai
        FROM dbo.GIAY_CHUYEN_TUYEN WHERE ID_HV = @hv AND TrangThai <> 'HUY'
        ORDER BY NgayViet DESC`);
      const cacPhieu = await req().query(`
        SELECT ID_PK, NgayKham, LoaiSucKhoe, KetLuan FROM dbo.PHIEU_KHAM
        WHERE ID_HV = @hv AND TrangThai = 'DA_DUYET' ORDER BY NgayKham DESC`);
      return {
        luotKham: lk.recordset,
        benhAn: ba.recordset,
        phieu: pk.recordset[0] ?? null,
        phieuCu: cacPhieu.recordset,
        giayChuyen: giay.recordset,
      };
    });
  }

  /** Các kết quả đã gửi về tiểu đoàn cho một học viên của đơn vị. */
  ketQuaTomTat(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const req = () => new sql.Request(tx).input('hv', sql.Int, id);
      const co = await req().query(`SELECT 1 AS ok FROM dbo.v_TD_HocVien WHERE ID_HV = @hv`);
      if (co.recordset.length === 0) throw new NotFoundException('Không tìm thấy học viên');
      const r = await req().query(`
        SELECT k.ID_YC, k.KetLuanChung, k.LoiDan, k.CanTheoDoi, k.CanChuyenTuyen, k.NgayTra
        FROM dbo.v_TD_KetQuaTomTat AS k
        JOIN dbo.v_TD_YeuCau AS y ON y.ID_YC = k.ID_YC
        WHERE y.ID_HV = @hv
        ORDER BY k.NgayTra DESC`);
      return r.recordset;
    });
  }

  create(user: SessionUser, dto: CreateHocVienDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertDonViThuocTieuDoan(tx, dto.idDv, dto.idTd);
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
        .input('diUng', sql.NVarChar(200), dto.diUng ?? null).query<{ ID_HV: number }>(`
          INSERT INTO dbo.HOC_VIEN (HoTen, NgaySinh, GioiTinh, CapBac, ID_DV, ID_TD, SoCCCD, SoBHYT, SDT, DiUng)
          OUTPUT inserted.ID_HV
          VALUES (@hoTen, @ngaySinh, @gioiTinh, @capBac, @idDv, @idTd, @cccd, @bhyt, @sdt,
                  ISNULL(@diUng, N'Không'))`);
      return { idHv: r.recordset[0].ID_HV };
    });
  }

  update(user: SessionUser, id: number, dto: UpdateHocVienDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertDonViThuocTieuDoan(tx, dto.idDv, dto.idTd);
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('hoTen', sql.NVarChar(100), dto.hoTen)
        .input('ngaySinh', sql.Date, dto.ngaySinh)
        .input('gioiTinh', sql.VarChar(3), dto.gioiTinh)
        .input('capBac', sql.NVarChar(30), dto.capBac ?? null)
        .input('idDv', sql.Int, dto.idDv)
        .input('idTd', sql.Int, dto.idTd)
        .input('cccd', sql.Char(12), dto.soCCCD ?? null)
        .input('bhyt', sql.VarChar(15), dto.soBHYT ?? null)
        .input('sdt', sql.VarChar(15), dto.sdt ?? null)
        .input('diUng', sql.NVarChar(200), dto.diUng ?? null).query(`
          UPDATE dbo.HOC_VIEN
          SET HoTen = @hoTen, NgaySinh = @ngaySinh, GioiTinh = @gioiTinh, CapBac = @capBac,
              ID_DV = @idDv, ID_TD = @idTd, SoCCCD = ISNULL(@cccd, SoCCCD), SoBHYT = @bhyt,
              SDT = @sdt, DiUng = ISNULL(@diUng, N'Không')
          WHERE ID_HV = @id`);
      if (r.rowsAffected[0] === 0) throw new NotFoundException('Không tìm thấy học viên');
      return { idHv: id };
    });
  }

  /** Lớp/đại đội phải thuộc đúng tiểu đoàn đã chọn (schema không kiểm tra việc này). */
  private async assertDonViThuocTieuDoan(tx: sql.Transaction, idDv: number, idTd: number) {
    const r = await new sql.Request(tx).input('dv', sql.Int, idDv).input('td', sql.Int, idTd)
      .query(`
      SELECT 1 AS ok
      FROM dbo.DON_VI d
      LEFT JOIN dbo.DON_VI p ON p.ID_DV = d.ID_DV_Cha
      LEFT JOIN dbo.DON_VI g ON g.ID_DV = p.ID_DV_Cha
      WHERE d.ID_DV = @dv AND @td IN (d.ID_DV, p.ID_DV, g.ID_DV)
        AND EXISTS (SELECT 1 FROM dbo.DON_VI t WHERE t.ID_DV = @td AND t.CapDV = 'TIEU_DOAN')`);
    if (r.recordset.length === 0) {
      throw new BadRequestException('Đơn vị không thuộc tiểu đoàn đã chọn');
    }
  }
}
