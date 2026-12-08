import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { assertCungHocVien } from '../common/ownership';
import type { DonThuocDto, DonThuocQuery, ThuocItemDto } from './don-thuoc.dto';

interface DauDon {
  ID_DT: number;
  ID_HV: number;
  ID_LK: number | null;
  ID_BA: number | null;
  NgayKe: Date;
  GhiChu: string | null;
  TenBacSi: string | null;
  // Phần đầu đơn khi in (MB07)
  HoTen: string;
  CapBac: string | null;
  DiUng: string | null;
  TenDonVi: string;
  ChanDoan: string | null;
}

interface DongThuoc {
  STT: number | null; // NULL khi đơn chưa có dòng thuốc nào
  TenThuoc: string | null;
  HamLuong: string | null;
  LieuDung: string | null;
  DuongDung: string | null;
  SoNgayDung: number | null;
}

type DonThuoc = DauDon & { thuoc: DongThuoc[] };
type DongDonThuoc = DauDon & DongThuoc;

@Injectable()
export class DonThuocService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  /** Đơn thuốc kèm các dòng thuốc, mới nhất trước. */
  list(user: SessionUser, query: DonThuocQuery) {
    if (query.idLk === undefined && query.idHv === undefined && query.idBa === undefined) {
      throw new BadRequestException(
        'Cần chọn lượt khám (idLk), bệnh án (idBa) hoặc học viên (idHv)',
      );
    }
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('lk', sql.Int, query.idLk ?? null)
        .input('hv', sql.Int, query.idHv ?? null)
        .input('ba', sql.Int, query.idBa ?? null).query<DongDonThuoc>(`
          SELECT t.ID_DT, t.ID_HV, t.ID_LK, t.ID_BA, t.NgayKe, t.GhiChu, bs.HoTen AS TenBacSi,
                 h.HoTen, h.CapBac, h.DiUng, dv.TenDV AS TenDonVi,
                 ISNULL(l.ChanDoan, b.ChanDoanVaoVien) AS ChanDoan,
                 c.STT, c.TenThuoc, c.HamLuong, c.LieuDung, c.DuongDung, c.SoNgayDung
          FROM dbo.DON_THUOC AS t
          LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = t.ID_BS
          JOIN dbo.HOC_VIEN AS h ON h.ID_HV = t.ID_HV
          JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
          LEFT JOIN dbo.LUOT_KHAM AS l ON l.ID_LK = t.ID_LK
          LEFT JOIN dbo.BENH_AN AS b ON b.ID_BA = t.ID_BA
          LEFT JOIN dbo.CHI_TIET_DON_THUOC AS c ON c.ID_DT = t.ID_DT
          WHERE (@lk IS NULL OR t.ID_LK = @lk) AND (@hv IS NULL OR t.ID_HV = @hv)
            AND (@ba IS NULL OR t.ID_BA = @ba)
          ORDER BY t.NgayKe DESC, t.ID_DT DESC, c.STT`);

      // Gộp các dòng của cùng một đơn
      const don = new Map<number, DonThuoc>();
      for (const dong of r.recordset) {
        const { STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung, ...dau } = dong;
        const d: DonThuoc = don.get(dau.ID_DT) ?? { ...dau, thuoc: [] };
        const thuoc = { STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung };
        if (thuoc.STT !== null) d.thuoc.push(thuoc);
        don.set(dau.ID_DT, d);
      }
      return [...don.values()];
    });
  }

  create(user: SessionUser, dto: DonThuocDto) {
    if ((dto.idLk === undefined) === (dto.idBa === undefined)) {
      throw new BadRequestException(
        'Đơn thuốc phải thuộc đúng một lượt khám (idLk) hoặc một bệnh án (idBa)',
      );
    }
    return withSession(this.pool, user, async (tx) => {
      if (dto.idLk !== undefined) await assertCungHocVien(tx, 'LUOT_KHAM', dto.idLk, dto.idHv);
      if (dto.idBa !== undefined) await assertCungHocVien(tx, 'BENH_AN', dto.idBa, dto.idHv);
      const head = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idLk', sql.Int, dto.idLk ?? null)
        .input('idBa', sql.Int, dto.idBa ?? null)
        .input('bs', sql.Int, user.idNd)
        .input('ghiChu', sql.NVarChar(500), dto.ghiChu ?? null).query<{ ID_DT: number }>(`
          INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BA, ID_BS, GhiChu)
          OUTPUT inserted.ID_DT
          VALUES (@idHv, @idLk, @idBa, @bs, @ghiChu)`);
      const idDt = head.recordset[0].ID_DT;
      for (const thuoc of dto.thuoc) await this.themDongThuoc(tx, idDt, thuoc);
      return { idDt };
    });
  }

  private async themDongThuoc(tx: sql.Transaction, idDt: number, thuoc: ThuocItemDto) {
    await new sql.Request(tx)
      .input('dt', sql.Int, idDt)
      .input('stt', sql.TinyInt, thuoc.stt)
      .input('ten', sql.NVarChar(200), thuoc.tenThuoc)
      .input('hl', sql.NVarChar(50), thuoc.hamLuong ?? null)
      .input('ld', sql.NVarChar(100), thuoc.lieuDung ?? null)
      .input('dd', sql.NVarChar(50), thuoc.duongDung ?? null)
      .input('sn', sql.TinyInt, thuoc.soNgayDung).query(`
        INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
        VALUES (@dt, @stt, @ten, @hl, @ld, @dd, @sn)`);
  }
}
