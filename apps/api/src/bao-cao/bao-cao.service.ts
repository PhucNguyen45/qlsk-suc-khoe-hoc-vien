import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import type { LoaiSucKhoeQuery, NhomBenhQuery } from './bao-cao.dto';

const LA_DUYET_BAO_CAO = `n.HanhDong = N'DUYET_BAO_CAO' AND n.BangDuLieu = N'DOT_KHAM'
  AND n.KhoaDuLieu = CAST(@dk AS NVARCHAR(50))`;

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

  /**
   * Ca đang điều trị theo đơn vị và nhóm bệnh; không trả chẩn đoán.
   * Văn thư chỉ cần số liệu nên không nhận họ tên (giảm dữ liệu định danh trong báo cáo).
   */
  caDieuTri(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`
        SELECT b.ID_BA, ${user.vaiTro === 'CHU_NHIEM' ? 'h.ID_HV, h.HoTen,' : ''} h.ID_TD, td.TenDV AS TenTieuDoan, b.NhomBenhChinh,
               b.NgayVaoVien, DATEDIFF(day, b.NgayVaoVien, SYSDATETIME()) AS SoNgay
        FROM dbo.BENH_AN AS b
        JOIN dbo.HOC_VIEN AS h ON h.ID_HV = b.ID_HV
        JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
        WHERE b.TrangThai = 'DANG_DIEU_TRI'
        ORDER BY b.NgayVaoVien DESC, b.ID_BA DESC`);
      return r.recordset;
    });
  }

  /** Số liệu của báo cáo tổng hợp một đợt khám (mẫu MB10). */
  tongHop(user: SessionUser, idDk: number) {
    return withSession(this.pool, user, async (tx) => {
      const req = () => new sql.Request(tx).input('dk', sql.Int, idDk);
      const dot = await req().query(
        `SELECT TenDot, NgayBatDau, NgayKetThuc FROM dbo.DOT_KHAM WHERE ID_DK = @dk`,
      );
      if (dot.recordset.length === 0) throw new NotFoundException('Không tìm thấy đợt khám');

      // Đã khám và phân loại tính trên phiếu đã được chủ nhiệm duyệt
      const loai = [1, 2, 3, 4, 5, 6]
        .map((i) => `SUM(CASE WHEN p.LoaiSucKhoe = ${i} THEN 1 ELSE 0 END) AS Loai${i}`)
        .join(', ');
      const donVi = await req().query(`
        SELECT td.TenDV AS TenTieuDoan, dd.TenDV AS TenDaiDoi, dv.TenDV AS TenDonVi,
               COUNT(*) AS TongQS,
               COUNT(p.ID_PK) AS DaKham, ${loai}
        FROM dbo.HOC_VIEN AS h
        JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
        JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
        LEFT JOIN dbo.DON_VI AS dd ON dd.ID_DV = dv.ID_DV_Cha AND dd.CapDV = 'DAI_DOI'
        LEFT JOIN dbo.PHIEU_KHAM AS p
          ON p.ID_HV = h.ID_HV AND p.ID_DK = @dk AND p.TrangThai = 'DA_DUYET'
        GROUP BY h.ID_TD, td.TenDV, dd.TenDV, h.ID_DV, dv.TenDV
        ORDER BY h.ID_TD, h.ID_DV`);

      // Mục III: hoạt động khám bệnh trong thời gian của đợt (ngày tính theo giờ Việt Nam)
      const ky = `
        DECLARE @tu DATE, @den DATE;
        SELECT @tu = NgayBatDau, @den = NgayKetThuc FROM dbo.DOT_KHAM WHERE ID_DK = @dk;`;
      const trongKy = (cot: string) =>
        `CAST(DATEADD(hour, 7, ${cot}) AS DATE) BETWEEN @tu AND @den`;
      const so = await req().query(`${ky}
        SELECT
          (SELECT COUNT(*) FROM dbo.LUOT_KHAM WHERE ${trongKy('ThoiDiem')}) AS luotKham,
          (SELECT COUNT(*) FROM dbo.BENH_AN WHERE ${trongKy('NgayVaoVien')}) AS benhAn,
          (SELECT COUNT(*) FROM dbo.GIAY_CHUYEN_TUYEN
            WHERE NgayViet BETWEEN @tu AND @den AND TrangThai <> 'HUY') AS giayChuyen,
          (SELECT COUNT(*) FROM dbo.GIAY_CHUYEN_TUYEN
            WHERE NgayViet BETWEEN @tu AND @den AND TrangThai = 'HOAN_THANH') AS ketQuaTuyenTren`);
      const nhom = await req().query(`${ky}
        SELECT TOP 5 NhomBenh, COUNT(*) AS So FROM dbo.LUOT_KHAM
        WHERE NhomBenh IS NOT NULL AND ${trongKy('ThoiDiem')}
        GROUP BY NhomBenh ORDER BY So DESC, NhomBenh`);

      const duyet = await req().query(`
        SELECT TOP 1 u.HoTen, n.ThoiDiem FROM dbo.NHAT_KY AS n
        JOIN dbo.NGUOI_DUNG AS u ON u.ID_ND = n.ID_ND
        WHERE ${LA_DUYET_BAO_CAO} ORDER BY n.ID_NK DESC`);

      return {
        duyet: duyet.recordset[0] ?? null,
        dot: dot.recordset[0],
        donVi: donVi.recordset,
        ...so.recordset[0],
        nhomBenh: nhom.recordset,
      };
    });
  }

  /**
   * Chủ nhiệm duyệt báo cáo của đợt đã đóng. CSDL không có bảng báo cáo nên việc duyệt
   * nằm trong NHAT_KY (chỉ ghi thêm, không sửa xóa được).
   */
  duyet(user: SessionUser, idDk: number) {
    return withSession(this.pool, user, async (tx) => {
      const req = () => new sql.Request(tx).input('dk', sql.Int, idDk);
      const dot = await req().query<{ TrangThai: string }>(
        `SELECT TrangThai FROM dbo.DOT_KHAM WITH (UPDLOCK, HOLDLOCK) WHERE ID_DK = @dk`,
      );
      if (dot.recordset.length === 0) throw new NotFoundException('Không tìm thấy đợt khám');
      if (dot.recordset[0].TrangThai !== 'DA_DONG') {
        throw new ConflictException('Chỉ duyệt báo cáo của đợt đã đóng');
      }
      const co = await req().query(
        `SELECT 1 AS ok FROM dbo.NHAT_KY AS n WHERE ${LA_DUYET_BAO_CAO}`,
      );
      if (co.recordset.length > 0) throw new ConflictException('Báo cáo của đợt này đã được duyệt');
      await req().input('nd', sql.Int, user.idNd).query(`
        INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu)
        VALUES (@nd, N'DUYET_BAO_CAO', N'DOT_KHAM', CAST(@dk AS NVARCHAR(50)))`);
      return { idDk };
    });
  }

  nhomBenh(user: SessionUser, { nam, thang }: NhomBenhQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('nam', sql.Int, nam ?? null)
        .input('thang', sql.Int, thang ?? null).query(`
          SELECT * FROM dbo.v_BaoCao_NhomBenh
          WHERE (@nam IS NULL OR Nam = @nam) AND (@thang IS NULL OR Thang = @thang)
          ORDER BY Nam DESC, Thang DESC, NhomBenh`);
      return r.recordset;
    });
  }
}
