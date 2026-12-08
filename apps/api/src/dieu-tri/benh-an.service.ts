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
  BenhAnQuery,
  CreateBenhAnDto,
  DienBienDto,
  KetThucDto,
  SuaBenhAnDto,
} from './benh-an.dto';

const COT = `
  b.ID_BA, b.ID_HV, h.HoTen, h.DiUng, td.TenDV AS TenTieuDoan, b.ID_LK_MoDau, b.NgayVaoVien,
  b.LyDoVaoVien, b.NhomBenhChinh, b.ChanDoanVaoVien, b.ChanDoanRaVien, b.TinhTrangRaVien,
  b.NgayRaVien, b.TrangThai, bs.HoTen AS TenBacSi`;
const TU = `
  FROM dbo.BENH_AN AS b
  JOIN dbo.HOC_VIEN AS h ON h.ID_HV = b.ID_HV
  JOIN dbo.DON_VI AS td ON td.ID_DV = h.ID_TD
  LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = b.ID_BS_Mo`;

const SAP = {
  ID_BA: 'b.ID_BA',
  HoTen: tiengViet('h.HoTen'),
  TenTieuDoan: tiengViet('td.TenDV'),
  NgayVaoVien: 'b.NgayVaoVien',
  NhomBenhChinh: tiengViet('b.NhomBenhChinh'),
  ChanDoanVaoVien: tiengViet('b.ChanDoanVaoVien'),
  TrangThai: 'b.TrangThai',
};

@Injectable()
export class BenhAnService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser, query: BenhAnQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('tt', sql.VarChar(20), query.trangThai ?? null)
        .input('lk', sql.Int, query.idLk ?? null)
        .input('off', sql.Int, offsetOf(query))
        .input('size', sql.Int, query.size).query(`
          SELECT ${COT} ${TU}
          WHERE (@tt IS NULL OR b.TrangThai = @tt) AND (@lk IS NULL OR b.ID_LK_MoDau = @lk)
          ORDER BY ${sapXep(query, SAP, ['b.NgayVaoVien DESC', 'b.ID_BA DESC'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  detail(user: SessionUser, idBa: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idBa)
        .query(`SELECT ${COT} ${TU} WHERE b.ID_BA = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy bệnh án');
      const db = await new sql.Request(tx).input('id', sql.Int, idBa).query(`
        SELECT d.ID_DB, d.ThoiDiem, d.Mach, d.NhietDo, d.HuyetAp, d.YLenh, d.NhanXet,
               bs.HoTen AS TenBacSi
        FROM dbo.DIEN_BIEN_DIEU_TRI AS d
        LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = d.ID_BS
        WHERE d.ID_BA = @id
        ORDER BY d.ThoiDiem DESC, d.ID_DB DESC`);
      return { ...r.recordset[0], dienBien: db.recordset };
    });
  }

  create(user: SessionUser, dto: CreateBenhAnDto) {
    return withSession(this.pool, user, async (tx) => {
      if (dto.idLk !== undefined) await assertCungHocVien(tx, 'LUOT_KHAM', dto.idLk, dto.idHv);
      // UX_BA_DANG_DIEU_TRI cũng chặn, kiểm tra trước để báo lỗi dễ hiểu
      const dang = await new sql.Request(tx).input('hv', sql.Int, dto.idHv).query(`
        SELECT 1 AS ok FROM dbo.BENH_AN WITH (UPDLOCK, HOLDLOCK)
        WHERE ID_HV = @hv AND TrangThai = 'DANG_DIEU_TRI'`);
      if (dang.recordset.length > 0) {
        throw new ConflictException('Học viên đang có một bệnh án chưa kết thúc');
      }
      const r = await new sql.Request(tx)
        .input('hv', sql.Int, dto.idHv)
        .input('lk', sql.Int, dto.idLk ?? null)
        .input('ly', sql.NVarChar(500), dto.lyDoVaoVien)
        .input('nhom', sql.NVarChar(150), dto.nhomBenh ?? null)
        .input('cd', sql.NVarChar(500), dto.chanDoanVaoVien ?? null)
        .input('bs', sql.Int, user.idNd).query<{ ID_BA: number }>(`
          INSERT INTO dbo.BENH_AN
            (ID_HV, ID_LK_MoDau, NgayVaoVien, LyDoVaoVien, NhomBenhChinh, ChanDoanVaoVien, ID_BS_Mo)
          OUTPUT inserted.ID_BA
          VALUES (@hv, @lk, SYSDATETIME(), @ly, @nhom, @cd, @bs)`);
      // Lượt khám dẫn tới nhập viện được tính là nội trú
      await new sql.Request(tx)
        .input('lk', sql.Int, dto.idLk ?? null)
        .query(`UPDATE dbo.LUOT_KHAM SET LoaiKham = 'NOI_TRU' WHERE ID_LK = @lk`);
      return { idBa: r.recordset[0].ID_BA };
    });
  }

  update(user: SessionUser, idBa: number, dto: SuaBenhAnDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertDangDieuTri(tx, idBa);
      await new sql.Request(tx)
        .input('id', sql.Int, idBa)
        .input('ly', sql.NVarChar(500), dto.lyDoVaoVien ?? null)
        .input('nhom', sql.NVarChar(150), dto.nhomBenh ?? null)
        .input('cd', sql.NVarChar(500), dto.chanDoanVaoVien ?? null).query(`
          UPDATE dbo.BENH_AN
          SET LyDoVaoVien = ISNULL(@ly, LyDoVaoVien),
              NhomBenhChinh = ISNULL(@nhom, NhomBenhChinh),
              ChanDoanVaoVien = ISNULL(@cd, ChanDoanVaoVien)
          WHERE ID_BA = @id`);
      return { idBa };
    });
  }

  ghiDienBien(user: SessionUser, idBa: number, dto: DienBienDto) {
    const coNoiDung = [dto.mach, dto.nhietDo, dto.huyetAp, dto.yLenh, dto.nhanXet].some(
      (v) => v !== undefined && v !== '',
    );
    if (!coNoiDung)
      throw new BadRequestException('Cần nhập ít nhất một chỉ số, y lệnh hoặc nhận xét');
    return withSession(this.pool, user, async (tx) => {
      await this.assertDangDieuTri(tx, idBa);
      const r = await new sql.Request(tx)
        .input('ba', sql.Int, idBa)
        .input('mach', sql.TinyInt, dto.mach ?? null)
        .input('nhiet', sql.Decimal(4, 1), dto.nhietDo ?? null)
        .input('ha', sql.VarChar(10), dto.huyetAp ?? null)
        .input('yl', sql.NVarChar(500), dto.yLenh ?? null)
        .input('nx', sql.NVarChar(500), dto.nhanXet ?? null)
        .input('bs', sql.Int, user.idNd).query<{ ID_DB: number }>(`
          INSERT INTO dbo.DIEN_BIEN_DIEU_TRI
            (ID_BA, ThoiDiem, Mach, NhietDo, HuyetAp, YLenh, NhanXet, ID_BS)
          OUTPUT inserted.ID_DB
          VALUES (@ba, SYSDATETIME(), @mach, @nhiet, @ha, @yl, @nx, @bs)`);
      return { idDb: r.recordset[0].ID_DB };
    });
  }

  ketThuc(user: SessionUser, idBa: number, dto: KetThucDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertDangDieuTri(tx, idBa);
      await new sql.Request(tx)
        .input('id', sql.Int, idBa)
        .input('cd', sql.NVarChar(500), dto.chanDoanRaVien)
        .input('tt', sql.NVarChar(200), dto.tinhTrangRaVien).query(`
          UPDATE dbo.BENH_AN
          SET TrangThai = 'DA_RA_VIEN', ChanDoanRaVien = @cd, TinhTrangRaVien = @tt,
              NgayRaVien = SYSDATETIME()
          WHERE ID_BA = @id`);
      return { idBa, trangThai: 'DA_RA_VIEN' };
    });
  }

  /** Giữ khóa dòng bệnh án đến hết transaction, để không bị đóng xen ngang. */
  private async assertDangDieuTri(tx: sql.Transaction, idBa: number): Promise<void> {
    const r = await new sql.Request(tx)
      .input('id', sql.Int, idBa)
      .query<{ TrangThai: string }>(
        `SELECT TrangThai FROM dbo.BENH_AN WITH (UPDLOCK, HOLDLOCK) WHERE ID_BA = @id`,
      );
    if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy bệnh án');
    if (r.recordset[0].TrangThai !== 'DANG_DIEU_TRI') {
      throw new ConflictException('Bệnh án đã kết thúc, không thay đổi được');
    }
  }
}
