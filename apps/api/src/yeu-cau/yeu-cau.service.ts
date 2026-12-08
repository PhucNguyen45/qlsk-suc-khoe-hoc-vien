import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { offsetOf, sapXep, tiengViet, type PagingQuery } from '../common/paging';
import { assertCungHocVien } from '../common/ownership';
import type {
  CreateYeuCauDto,
  KetQuaTomTatDto,
  TrangThaiYeuCauDto,
  BoSungYeuCauDto,
} from './yeu-cau.dto';

// Bệnh xá đọc bảng gốc: cùng các cột của v_TD_YeuCau (để frontend dùng một kiểu), thêm người tiếp nhận.
// Quân y tiểu đoàn đọc view; view không có cột ID_NguoiTiepNhan.
const NGUON_BENH_XA = `(
  SELECT y.ID_YC, y.ID_TD, y.ID_HV, h.HoTen, y.NgayTao, y.MucDo, y.TrangThai,
         y.LyDoTraLai, y.LyDoHuy, y.ID_NguoiTiepNhan
  FROM dbo.YEU_CAU_KHAM AS y JOIN dbo.HOC_VIEN AS h ON h.ID_HV = y.ID_HV)`;

const SAP = {
  ID_YC: 'yc.ID_YC',
  HoTen: tiengViet('yc.HoTen'),
  NgayTao: 'yc.NgayTao',
  MucDo: 'yc.MucDo',
  TrangThai: 'yc.TrangThai',
};

/** Bác sĩ cần hàng đợi (khẩn trước, chờ lâu trước); tiểu đoàn cần việc mới lập gần đây. */
const thuTuMacDinh = (user: SessionUser) =>
  user.vaiTro === 'QUAN_Y_TD'
    ? ['yc.ID_YC DESC']
    : ["CASE yc.MucDo WHEN 'KHAN' THEN 0 ELSE 1 END", 'yc.NgayTao', 'yc.ID_YC'];

@Injectable()
export class YeuCauService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  /** Quân y tiểu đoàn gọi thủ tục; RLS và thủ tục kiểm tra học viên thuộc tiểu đoàn. */
  create(user: SessionUser, dto: CreateYeuCauDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('ID_NguoiLap', sql.Int, user.idNd)
        .input('ID_HV', sql.Int, dto.idHv)
        .input('TrieuChung', sql.NVarChar(500), dto.trieuChung)
        .input('MucDo', sql.VarChar(10), dto.mucDo ?? 'THUONG')
        .input('NgayBatDauTrieuChung', sql.Date, dto.ngayBatDauTrieuChung ?? null)
        .input('NhietDo', sql.Decimal(4, 1), dto.nhietDo ?? null)
        .input('Mach', sql.TinyInt, dto.mach ?? null)
        .input('HuyetAp', sql.VarChar(10), dto.huyetAp ?? null)
        .input('TienSuBoSung', sql.NVarChar(500), dto.tienSuBoSung ?? null)
        .output('ID_YC', sql.Int)
        .execute<{ ID_YC: number }>('dbo.usp_TaoYeuCauKham');
      return { idYc: r.output.ID_YC };
    });
  }

  list(user: SessionUser, paging: PagingQuery, trangThai?: string) {
    return withSession(this.pool, user, async (tx) => {
      const from = user.vaiTro === 'QUAN_Y_TD' ? 'dbo.v_TD_YeuCau' : NGUON_BENH_XA;
      const r = await new sql.Request(tx)
        .input('tt', sql.VarChar(15), trangThai ?? null)
        .input('off', sql.Int, offsetOf(paging))
        .input('size', sql.Int, paging.size).query(`
          SELECT * FROM ${from} AS yc
          WHERE (@tt IS NULL OR yc.TrangThai = @tt)
          ORDER BY ${sapXep(paging, SAP, thuTuMacDinh(user))}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  detail(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(`SELECT * FROM ${NGUON_BENH_XA} AS yc WHERE yc.ID_YC = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy yêu cầu khám');

      // Triệu chứng và sinh hiệu chỉ trả cho bác sĩ
      const trieuChung =
        user.vaiTro === 'BAC_SI'
          ? await new sql.Request(tx).input('id', sql.Int, id).query(`
              SELECT TrieuChung, NgayBatDauTrieuChung, NhietDo, Mach, HuyetAp, TienSuBoSung
              FROM dbo.YEU_CAU_KHAM WHERE ID_YC = @id`)
          : undefined;

      const ls = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(
          `SELECT TrangThaiCu, TrangThaiMoi, ThoiDiem, ID_ND FROM dbo.LICH_SU_YEU_CAU WHERE ID_YC = @id ORDER BY ThoiDiem, ID_LS`,
        );
      return { ...r.recordset[0], ...trieuChung?.recordset[0], lichSu: ls.recordset };
    });
  }

  changeStatus(user: SessionUser, id: number, dto: TrangThaiYeuCauDto) {
    if ((dto.trangThaiMoi === 'TRA_LAI' || dto.trangThaiMoi === 'DA_HUY') && !dto.lyDo) {
      throw new BadRequestException('Cần nêu lý do khi trả lại hoặc hủy yêu cầu');
    }
    return withSession(this.pool, user, async (tx) => {
      await new sql.Request(tx)
        .input('ID_YC', sql.Int, id)
        .input('TrangThaiMoi', sql.VarChar(15), dto.trangThaiMoi)
        .input('ID_ND', sql.Int, user.idNd)
        .input('LyDo', sql.NVarChar(500), dto.lyDo ?? null)
        .execute('dbo.usp_CapNhatTrangThaiYeuCau');
      return { idYc: id, trangThai: dto.trangThaiMoi };
    });
  }

  ketQuaTomTat(user: SessionUser, id: number, dto: KetQuaTomTatDto) {
    return withSession(this.pool, user, async (tx) => {
      let idLk = dto.idLk;
      if (idLk !== undefined) {
        const yc = await new sql.Request(tx)
          .input('id', sql.Int, id)
          .query<{ ID_HV: number }>(`SELECT ID_HV FROM dbo.YEU_CAU_KHAM WHERE ID_YC = @id`);
        // Không tìm thấy yêu cầu thì để thủ tục báo lỗi như bình thường
        if (yc.recordset[0]) await assertCungHocVien(tx, 'LUOT_KHAM', idLk, yc.recordset[0].ID_HV);
      } else {
        // Yêu cầu đã có lượt khám thì gắn kết quả vào lượt đó
        const lk = await new sql.Request(tx)
          .input('id', sql.Int, id)
          .query<{ ID_LK: number }>(`SELECT ID_LK FROM dbo.LUOT_KHAM WHERE ID_YC = @id`);
        idLk = lk.recordset[0]?.ID_LK;
      }
      await new sql.Request(tx)
        .input('ID_YC', sql.Int, id)
        .input('ID_BS', sql.Int, user.idNd)
        .input('KetLuanChung', sql.NVarChar(500), dto.ketLuanChung)
        .input('LoiDan', sql.NVarChar(500), dto.loiDan ?? null)
        .input('CanTheoDoi', sql.Bit, dto.canTheoDoi)
        .input('CanChuyenTuyen', sql.Bit, dto.canChuyenTuyen)
        .input('ID_LK', sql.Int, idLk ?? null)
        .execute('dbo.usp_TraKetQuaTomTat');
      return { idYc: id, trangThai: 'DA_CO_KET_QUA' };
    });
  }

  getKetQua(user: SessionUser, id: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query(`SELECT * FROM dbo.v_TD_KetQuaTomTat WHERE ID_YC = @id`);
      if (r.recordset.length === 0) throw new NotFoundException('Chưa có kết quả tóm tắt');
      return r.recordset[0];
    });
  }

  /** Bổ sung theo lý do trả lại rồi gửi lại, trong một giao dịch. */
  boSung(user: SessionUser, id: number, dto: BoSungYeuCauDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('td', sql.Int, user.idTd)
        .input('tc', sql.NVarChar(500), dto.trieuChung ?? null)
        .input('muc', sql.VarChar(10), dto.mucDo ?? null)
        .input('ngay', sql.Date, dto.ngayBatDauTrieuChung ?? null)
        .input('nhiet', sql.Decimal(4, 1), dto.nhietDo ?? null)
        .input('mach', sql.TinyInt, dto.mach ?? null)
        .input('ha', sql.VarChar(10), dto.huyetAp ?? null)
        .input('ts', sql.NVarChar(500), dto.tienSuBoSung ?? null).query(`
          UPDATE dbo.YEU_CAU_KHAM
          SET TrieuChung = ISNULL(@tc, TrieuChung), MucDo = ISNULL(@muc, MucDo),
              NgayBatDauTrieuChung = ISNULL(@ngay, NgayBatDauTrieuChung),
              NhietDo = ISNULL(@nhiet, NhietDo), Mach = ISNULL(@mach, Mach),
              HuyetAp = ISNULL(@ha, HuyetAp), TienSuBoSung = ISNULL(@ts, TienSuBoSung)
          WHERE ID_YC = @id AND ID_TD = @td AND TrangThai = 'TRA_LAI'`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Chỉ bổ sung được yêu cầu của đơn vị đang bị trả lại');
      }
      await new sql.Request(tx)
        .input('ID_YC', sql.Int, id)
        .input('TrangThaiMoi', sql.VarChar(15), 'DA_GUI')
        .input('ID_ND', sql.Int, user.idNd)
        .execute('dbo.usp_CapNhatTrangThaiYeuCau');
      return { idYc: id, trangThai: 'DA_GUI' };
    });
  }

  /**
   * Học viên đơn vị cần quan tâm trong 30 ngày: ca được dặn theo dõi và kết quả từ tuyến trên.
   * Chỉ kết luận tóm tắt và lời dặn, không có chẩn đoán trong hồ sơ.
   */
  theoDoi(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).input('td', sql.Int, user.idTd).query(`
        SELECT 'THEO_DOI' AS Loai, HoTen, KetLuanChung AS NoiDung, LoiDan, NgayTra AS Ngay
        FROM dbo.v_TD_KetQuaTomTat
        WHERE ID_TD = @td AND CanTheoDoi = 1 AND NgayTra >= DATEADD(day, -30, SYSDATETIME())
        UNION ALL
        SELECT 'TUYEN_TREN', h.HoTen, N'Về từ ' + g.NoiChuyenDen,
               LTRIM(STUFF(l.TrieuChung, 1, CHARINDEX(N']', l.TrieuChung), N'')), l.ThoiDiem
        FROM dbo.GIAY_CHUYEN_TUYEN AS g
        JOIN dbo.HOC_VIEN AS h ON h.ID_HV = g.ID_HV
        JOIN dbo.LUOT_KHAM AS l ON l.ID_HV = g.ID_HV
          AND CHARINDEX(N'[Kết quả chuyển tuyến ' + g.SoGiay + N']', l.TrieuChung) = 1
        WHERE h.ID_TD = @td AND g.TrangThai = 'HOAN_THANH'
          AND l.ThoiDiem >= DATEADD(day, -30, SYSDATETIME())
        ORDER BY Ngay DESC`);
      return r.recordset;
    });
  }
}
