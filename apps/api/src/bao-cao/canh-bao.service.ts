import { Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';

// Ngưỡng giả định, đổi tại đây
const QUA_HAN_PHUT = { KHAN: 4 * 60, THUONG: 24 * 60 };
const CUM_BENH = { soCa: 5, soNgay: 3 };
const LECH_TIEN_DO = 10; // điểm phần trăm

/** Cảnh báo hỗ trợ quyết định: chỉ đề xuất, người có thẩm quyền quyết định. */
@Injectable()
export class CanhBaoService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  tongHop(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      // Yêu cầu chưa được tiếp nhận quá hạn
      const quaHan = await new sql.Request(tx)
        .input('khan', sql.Int, QUA_HAN_PHUT.KHAN)
        .input('thuong', sql.Int, QUA_HAN_PHUT.THUONG).query(`
          SELECT y.ID_YC, h.HoTen, td.TenDV AS TenTieuDoan, y.MucDo, y.NgayTao,
                 DATEDIFF(hour, y.NgayTao, SYSDATETIME()) AS SoGio
          FROM dbo.YEU_CAU_KHAM AS y
          JOIN dbo.HOC_VIEN AS h ON h.ID_HV = y.ID_HV
          JOIN dbo.DON_VI AS td ON td.ID_DV = y.ID_TD
          WHERE y.TrangThai = 'DA_GUI'
            AND DATEDIFF(minute, y.NgayTao, SYSDATETIME())
                > CASE y.MucDo WHEN 'KHAN' THEN @khan ELSE @thuong END
          ORDER BY y.NgayTao`);

      // BMI hoặc huyết áp ngoài ngưỡng, theo phiếu khám mới nhất của mỗi học viên
      const chiSo = await new sql.Request(tx).query(`
        WITH moiNhat AS (
          SELECT ID_PK, ID_HV, ChieuCao, CanNang,
                 ROW_NUMBER() OVER (PARTITION BY ID_HV ORDER BY NgayKham DESC, ID_PK DESC) AS stt
          FROM dbo.PHIEU_KHAM)
        SELECT h.ID_HV, h.HoTen, td.TenDV AS TenTieuDoan, p.ID_PK, x.BMI, ha.GiaTri AS HuyetAp
        FROM moiNhat AS p
        JOIN dbo.HOC_VIEN AS h ON h.ID_HV = p.ID_HV
        JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
        LEFT JOIN dbo.CHI_TIEU_KHAM AS ha ON ha.ID_PK = p.ID_PK AND ha.MaCT = 'HUYET_AP'
        CROSS APPLY (SELECT CAST(ROUND(
            p.CanNang / NULLIF(SQUARE(p.ChieuCao / 100.0), 0), 1) AS DECIMAL(5,1)) AS BMI) AS x
        CROSS APPLY (SELECT NULLIF(CHARINDEX('/', ha.GiaTri), 0) AS vt) AS s
        CROSS APPLY (SELECT TRY_CAST(LEFT(ha.GiaTri, s.vt - 1) AS INT) AS Tren,
                            TRY_CAST(SUBSTRING(ha.GiaTri, s.vt + 1, 10) AS INT) AS Duoi) AS a
        WHERE p.stt = 1 AND (x.BMI < 18.5 OR x.BMI >= 25 OR a.Tren >= 140 OR a.Duoi >= 90)
        ORDER BY td.TenDV, h.HoTen`);

      // Nhiều học viên cùng tiểu đoàn mắc cùng nhóm bệnh trong ít ngày
      const cumBenh = await new sql.Request(tx)
        .input('soCa', sql.Int, CUM_BENH.soCa)
        .input('soNgay', sql.Int, CUM_BENH.soNgay).query(`
          SELECT td.TenDV AS TenTieuDoan, l.NhomBenh, COUNT(DISTINCT l.ID_HV) AS SoCa
          FROM dbo.LUOT_KHAM AS l
          JOIN dbo.HOC_VIEN AS h ON h.ID_HV = l.ID_HV
          JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
          WHERE l.NhomBenh IS NOT NULL AND l.ThoiDiem >= DATEADD(day, -@soNgay, SYSDATETIME())
          GROUP BY td.TenDV, l.NhomBenh
          HAVING COUNT(DISTINCT l.ID_HV) >= @soCa
          ORDER BY SoCa DESC`);

      // Kế hoạch so với thực tế của các đợt đang chạy, xếp theo độ lệch
      const tienDo = await new sql.Request(tx).input('nguong', sql.Int, LECH_TIEN_DO).query(`
        WITH lich AS (
          SELECT DISTINCT d.ID_DK, d.TenDot, d.NgayBatDau, d.NgayKetThuc, l.ID_TD
          FROM dbo.DOT_KHAM AS d
          JOIN dbo.LICH_DOT_KHAM AS l ON l.ID_DK = d.ID_DK
          WHERE d.TrangThai IN ('DA_GUI', 'DANG_KHAM')),
        so AS (
          SELECT lich.*,
            (SELECT COUNT(*) FROM dbo.HOC_VIEN AS h WHERE h.ID_TD = lich.ID_TD) AS DuKien,
            (SELECT COUNT(*) FROM dbo.PHIEU_KHAM AS p
               JOIN dbo.HOC_VIEN AS h ON h.ID_HV = p.ID_HV
             WHERE p.ID_DK = lich.ID_DK AND h.ID_TD = lich.ID_TD AND p.TrangThai = 'DA_DUYET') AS DaKham,
            DATEDIFF(day, lich.NgayBatDau, SYSDATETIME()) + 1 AS DaQua,
            DATEDIFF(day, lich.NgayBatDau, lich.NgayKetThuc) + 1 AS TongNgay
          FROM lich),
        tyLe AS (
          SELECT so.*,
            CASE WHEN DuKien = 0 THEN 0 ELSE DaKham * 100 / DuKien END AS ThucTe,
            CASE WHEN DaQua <= 0 THEN 0 WHEN DaQua >= TongNgay THEN 100
                 ELSE DaQua * 100 / TongNgay END AS KeHoach
          FROM so)
        SELECT t.ID_DK, t.TenDot, t.ID_TD, td.TenDV AS TenTieuDoan, t.DuKien, t.DaKham,
               t.KeHoach, t.ThucTe,
               CAST(CASE WHEN t.ThucTe - t.KeHoach < -@nguong THEN 1 ELSE 0 END AS BIT) AS Cham
        FROM tyLe AS t
        JOIN dbo.DON_VI AS td ON td.ID_DV = t.ID_TD
        ORDER BY t.ThucTe - t.KeHoach, t.ID_DK, t.ID_TD`);

      return {
        quaHan: quaHan.recordset,
        chiSo: chiSo.recordset,
        cumBenh: cumBenh.recordset,
        tienDo: tienDo.recordset,
      };
    });
  }
}
