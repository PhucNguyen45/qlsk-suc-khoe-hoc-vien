import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { offsetOf, sapXep, tiengViet } from '../common/paging';
import type {
  ChiTieuDto,
  ChuyenKhoaDto,
  CreatePhieuKhamDto,
  KetLuanPhieuDto,
  PhieuKhamQuery,
  SuaPhieuDaDuyetDto,
  TheLucDto,
  TraLaiPhieuDto,
} from './phieu-kham.dto';

// PHIEU_KHAM.TrangThai
type TrangThaiPhieu = 'DANG_KHAM' | 'CHO_DUYET' | 'DA_DUYET' | 'TRA_LAI';

const SAP = {
  ID_PK: 'p.ID_PK',
  HoTen: tiengViet('h.HoTen'),
  TenDot: tiengViet('d.TenDot'),
  NgayKham: 'p.NgayKham',
  LoaiSucKhoe: 'p.LoaiSucKhoe',
  TrangThai: 'p.TrangThai',
};

@Injectable()
export class PhieuKhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  list(user: SessionUser, query: PhieuKhamQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input(
          'tt',
          sql.VarChar(15),
          user.vaiTro === 'VAN_THU' ? 'DA_DUYET' : (query.trangThai ?? null),
        )
        .input('off', sql.Int, offsetOf(query))
        .input('size', sql.Int, query.size).query(`
          SELECT p.ID_PK, p.ID_HV, h.HoTen, p.ID_DK, d.TenDot, p.NgayKham, p.LoaiSucKhoe, p.TrangThai
          FROM dbo.PHIEU_KHAM AS p
          JOIN dbo.HOC_VIEN AS h ON h.ID_HV = p.ID_HV
          JOIN dbo.DOT_KHAM AS d ON d.ID_DK = p.ID_DK
          WHERE (@tt IS NULL OR p.TrangThai = @tt)
          ORDER BY ${sapXep(query, SAP, ['p.ID_PK DESC'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }

  /** Phiếu kèm toàn bộ danh mục chỉ tiêu và chuyên khoa (mục chưa ghi có giá trị NULL). */
  detail(user: SessionUser, idPk: number) {
    return withSession(this.pool, user, async (tx) => {
      const phieu = await new sql.Request(tx).input('id', sql.Int, idPk).query(`
        SELECT p.ID_PK, p.ID_HV, h.HoTen, h.DiUng, p.ID_DK, d.TenDot, p.NgayKham, p.ChieuCao, p.CanNang,
               p.LoaiSucKhoe, p.KetLuan, p.TrangThai, p.NgayDuyet,
               bs.HoTen AS TenBacSi, cn.HoTen AS TenNguoiDuyet,
               h.NgaySinh, h.GioiTinh, h.CapBac, dv.TenDV AS TenDonVi,
               '********' + RIGHT(h.SoCCCD, 4) AS SoCCCDChe,
               CASE WHEN p.TrangThai = 'TRA_LAI' THEN
                 (SELECT TOP 1 n.LyDo FROM dbo.NHAT_KY AS n
                  WHERE n.BangDuLieu = N'PHIEU_KHAM' AND n.HanhDong = N'TRA_LAI_PHIEU'
                    AND n.KhoaDuLieu = CAST(p.ID_PK AS NVARCHAR(50))
                  ORDER BY n.ID_NK DESC) END AS LyDoTraLai
        FROM dbo.PHIEU_KHAM AS p
        JOIN dbo.HOC_VIEN AS h ON h.ID_HV = p.ID_HV
        JOIN dbo.DOT_KHAM AS d ON d.ID_DK = p.ID_DK
        JOIN dbo.DON_VI AS dv ON dv.ID_DV = h.ID_DV
        LEFT JOIN dbo.NGUOI_DUNG AS bs ON bs.ID_ND = p.ID_BS_KetLuan
        LEFT JOIN dbo.NGUOI_DUNG AS cn ON cn.ID_ND = p.ID_CN_Duyet
        WHERE p.ID_PK = @id`);
      if (phieu.recordset.length === 0) throw new NotFoundException('Không tìm thấy phiếu');
      // Văn thư chỉ mở phiếu để in, nên chỉ phiếu đã duyệt
      if (user.vaiTro === 'VAN_THU' && phieu.recordset[0].TrangThai !== 'DA_DUYET') {
        throw new ForbiddenException('Văn thư chỉ xem được phiếu đã duyệt');
      }

      const chiTieu = await new sql.Request(tx).input('id', sql.Int, idPk).query(`
        SELECT m.MaCT, m.TenCT, m.DonViTinh, k.GiaTri
        FROM dbo.DANH_MUC_CHI_TIEU AS m
        LEFT JOIN dbo.CHI_TIEU_KHAM AS k ON k.MaCT = m.MaCT AND k.ID_PK = @id
        ORDER BY m.MaCT`);
      const chuyenKhoa = await new sql.Request(tx).input('id', sql.Int, idPk).query(`
        SELECT m.MaCK, m.TenCK, m.LoaiCK, k.DiemSo, k.LyDo
        FROM dbo.DANH_MUC_CHUYEN_KHOA AS m
        LEFT JOIN dbo.KET_QUA_CHUYEN_KHOA AS k ON k.MaCK = m.MaCK AND k.ID_PK = @id
        ORDER BY m.LoaiCK DESC, m.MaCK`);
      return {
        ...phieu.recordset[0],
        chiTieu: chiTieu.recordset,
        chuyenKhoa: chuyenKhoa.recordset,
      };
    });
  }

  capNhatTheLuc(user: SessionUser, idPk: number, dto: TheLucDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertEditable(tx, idPk);
      await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('ngay', sql.Date, dto.ngayKham)
        .input('cao', sql.Decimal(5, 1), dto.chieuCao ?? null)
        .input('nang', sql.Decimal(5, 1), dto.canNang ?? null).query(`
          UPDATE dbo.PHIEU_KHAM SET NgayKham = @ngay, ChieuCao = @cao, CanNang = @nang
          WHERE ID_PK = @id`);
      return { idPk };
    });
  }

  create(user: SessionUser, dto: CreatePhieuKhamDto) {
    return withSession(this.pool, user, async (tx) => {
      const dot = await new sql.Request(tx)
        .input('idDk', sql.Int, dto.idDk)
        .query<{ TrangThai: string }>(`SELECT TrangThai FROM dbo.DOT_KHAM WHERE ID_DK = @idDk`);
      if (dot.recordset[0]?.TrangThai !== 'DANG_KHAM') {
        throw new ConflictException('Chỉ lập phiếu được trong đợt đang khám');
      }
      // UQ_PHIEU_HV_DK cũng chặn, kiểm tra trước để báo lỗi dễ hiểu
      const trung = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idDk', sql.Int, dto.idDk)
        .query(
          `SELECT 1 AS ok FROM dbo.PHIEU_KHAM WITH (UPDLOCK, HOLDLOCK) WHERE ID_HV = @idHv AND ID_DK = @idDk`,
        );
      if (trung.recordset.length > 0) {
        throw new ConflictException('Học viên đã có phiếu khám trong đợt này');
      }
      const r = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idDk', sql.Int, dto.idDk)
        .input('ngay', sql.Date, dto.ngayKham)
        .input('cao', sql.Decimal(5, 1), dto.chieuCao ?? null)
        .input('nang', sql.Decimal(5, 1), dto.canNang ?? null).query<{ ID_PK: number }>(`
          INSERT INTO dbo.PHIEU_KHAM (ID_HV, ID_DK, NgayKham, ChieuCao, CanNang)
          OUTPUT inserted.ID_PK
          VALUES (@idHv, @idDk, @ngay, @cao, @nang)`);
      return { idPk: r.recordset[0].ID_PK };
    });
  }

  ghiChiTieu(user: SessionUser, idPk: number, dto: ChiTieuDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertEditable(tx, idPk);
      for (const item of dto.items) {
        await new sql.Request(tx)
          .input('pk', sql.Int, idPk)
          .input('ma', sql.VarChar(20), item.maCt)
          .input('gt', sql.NVarChar(200), item.giaTri).query(`
            MERGE dbo.CHI_TIEU_KHAM AS t
            USING (SELECT @pk AS ID_PK, @ma AS MaCT) AS s
              ON t.ID_PK = s.ID_PK AND t.MaCT = s.MaCT
            WHEN MATCHED THEN UPDATE SET GiaTri = @gt
            WHEN NOT MATCHED THEN INSERT (ID_PK, MaCT, GiaTri) VALUES (@pk, @ma, @gt);`);
      }
      return { idPk, soChiTieu: dto.items.length };
    });
  }

  ghiChuyenKhoa(user: SessionUser, idPk: number, dto: ChuyenKhoaDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertEditable(tx, idPk);
      for (const item of dto.items) {
        await new sql.Request(tx)
          .input('pk', sql.Int, idPk)
          .input('ck', sql.VarChar(10), item.maCk)
          .input('diem', sql.TinyInt, item.diemSo)
          .input('ly', sql.NVarChar(500), item.lyDo ?? null)
          .input('bs', sql.Int, user.idNd).query(`
            MERGE dbo.KET_QUA_CHUYEN_KHOA AS t
            USING (SELECT @pk AS ID_PK, @ck AS MaCK) AS s
              ON t.ID_PK = s.ID_PK AND t.MaCK = s.MaCK
            WHEN MATCHED THEN UPDATE SET DiemSo = @diem, LyDo = @ly, ID_BS = @bs
            WHEN NOT MATCHED THEN INSERT (ID_PK, MaCK, DiemSo, LyDo, ID_BS)
              VALUES (@pk, @ck, @diem, @ly, @bs);`);
      }
      return { idPk, soChuyenKhoa: dto.items.length };
    });
  }

  /** Bác sĩ gửi phiếu lên chủ nhiệm duyệt. */
  guiDuyet(user: SessionUser, idPk: number, dto: KetLuanPhieuDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('loai', sql.TinyInt, dto.loaiSucKhoe)
        .input('kl', sql.NVarChar(500), dto.ketLuan ?? null)
        .input('bs', sql.Int, user.idNd).query(`
          UPDATE dbo.PHIEU_KHAM
          SET TrangThai = 'CHO_DUYET', LoaiSucKhoe = @loai, KetLuan = @kl, ID_BS_KetLuan = @bs
          WHERE ID_PK = @id AND TrangThai IN ('DANG_KHAM', 'TRA_LAI')`);
      if (r.rowsAffected[0] === 0) {
        throw new ConflictException('Phiếu không ở trạng thái đang khám hoặc không tồn tại');
      }
      return { idPk, trangThai: 'CHO_DUYET' };
    });
  }

  listChoDuyet(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`
        SELECT ID_PK, ID_HV, ID_DK, NgayKham, LoaiSucKhoe, TrangThai
        FROM dbo.PHIEU_KHAM WHERE TrangThai = 'CHO_DUYET' ORDER BY ID_PK`);
      return r.recordset;
    });
  }

  duyet(user: SessionUser, idPk: number, dto: KetLuanPhieuDto) {
    return withSession(this.pool, user, async (tx) => {
      await new sql.Request(tx)
        .input('ID_PK', sql.Int, idPk)
        .input('ID_CN', sql.Int, user.idNd)
        .input('LoaiSucKhoe', sql.TinyInt, dto.loaiSucKhoe)
        .input('KetLuan', sql.NVarChar(500), dto.ketLuan ?? null)
        .execute('dbo.usp_DuyetPhieuKham');
      return { idPk, trangThai: 'DA_DUYET' };
    });
  }

  /** Trả phiếu về bác sĩ. PHIEU_KHAM không có cột lý do nên lý do nằm trong NHAT_KY. */
  traLai(user: SessionUser, idPk: number, dto: TraLaiPhieuDto) {
    return withSession(this.pool, user, async (tx) => {
      if ((await this.khoaPhieu(tx, idPk)) !== 'CHO_DUYET') {
        throw new ConflictException('Phiếu không ở trạng thái chờ duyệt');
      }
      await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('nd', sql.Int, user.idNd)
        .input('ly', sql.NVarChar(500), dto.lyDo).query(`
          UPDATE dbo.PHIEU_KHAM SET TrangThai = 'TRA_LAI' WHERE ID_PK = @id;
          INSERT INTO dbo.NHAT_KY (ID_ND, HanhDong, BangDuLieu, KhoaDuLieu, LyDo)
          VALUES (@nd, N'TRA_LAI_PHIEU', N'PHIEU_KHAM', CAST(@id AS NVARCHAR(50)), @ly);`);
      return { idPk, trangThai: 'TRA_LAI' };
    });
  }

  /**
   * Sửa phiếu đã duyệt: bắt buộc có lý do. Lý do đặt vào SESSION_CONTEXT
   * để trigger trg_PhieuKham_KhoaSauDuyet cho phép sửa và ghi NHAT_KY.
   */
  suaDaDuyet(user: SessionUser, idPk: number, dto: SuaPhieuDaDuyetDto) {
    return withSession(this.pool, user, async (tx) => {
      if ((await this.khoaPhieu(tx, idPk)) !== 'DA_DUYET') {
        throw new BadRequestException('Chỉ sửa phiếu đã duyệt bằng thao tác này');
      }
      await new sql.Request(tx)
        .input('ly', sql.NVarChar(500), dto.lyDo)
        .query(`EXEC sp_set_session_context N'LY_DO_SUA', @ly;`);
      await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('loai', sql.TinyInt, dto.loaiSucKhoe ?? null)
        .input('kl', sql.NVarChar(500), dto.ketLuan ?? null).query(`
          UPDATE dbo.PHIEU_KHAM
          SET LoaiSucKhoe = ISNULL(@loai, LoaiSucKhoe), KetLuan = ISNULL(@kl, KetLuan)
          WHERE ID_PK = @id`);
      return { idPk, daSua: true };
    });
  }

  /** Chỉ ghi chỉ tiêu, chuyên khoa khi phiếu đang khám hoặc bị trả lại. */
  private async assertEditable(tx: sql.Transaction, idPk: number): Promise<void> {
    const trangThai = await this.khoaPhieu(tx, idPk);
    if (trangThai !== 'DANG_KHAM' && trangThai !== 'TRA_LAI') {
      throw new ConflictException(
        'Phiếu đang chờ duyệt hoặc đã duyệt, không sửa được bằng thao tác này',
      );
    }
  }

  /** Đọc trạng thái và giữ khóa dòng phiếu đến hết transaction, để không bị duyệt xen ngang. */
  private async khoaPhieu(tx: sql.Transaction, idPk: number): Promise<TrangThaiPhieu> {
    const r = await new sql.Request(tx)
      .input('id', sql.Int, idPk)
      .query<{ TrangThai: TrangThaiPhieu }>(
        `SELECT TrangThai FROM dbo.PHIEU_KHAM WITH (UPDLOCK, HOLDLOCK) WHERE ID_PK = @id`,
      );
    if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy phiếu');
    return r.recordset[0].TrangThai;
  }
}
