import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import type {
  ChiTieuDto, ChuyenKhoaDto, CreateLuotKhamDto, CreatePhieuKhamDto, DonThuocDto, DuyetDto, GuiDuyetDto, SuaPhieuDaDuyetDto,
} from './kham.dto';

@Injectable()
export class KhamService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  createLuotKham(user: SessionUser, dto: CreateLuotKhamDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idYc', sql.Int, dto.idYc ?? null)
        .input('idBs', sql.Int, user.idNd)
        .input('loai', sql.VarChar(10), dto.loaiKham)
        .input('trieuChung', sql.NVarChar(500), dto.trieuChung ?? null)
        .input('nhom', sql.NVarChar(150), dto.nhomBenh ?? null)
        .input('chanDoan', sql.NVarChar(500), dto.chanDoan ?? null)
        .query<{ ID_LK: number }>(`
          INSERT INTO dbo.LUOT_KHAM (ID_HV, ID_YC, ID_BS, LoaiKham, TrieuChung, NhomBenh, ChanDoan)
          OUTPUT inserted.ID_LK
          VALUES (@idHv, @idYc, @idBs, @loai, @trieuChung, @nhom, @chanDoan)`);
      return { idLk: r.recordset[0].ID_LK };
    });
  }

  createPhieu(user: SessionUser, dto: CreatePhieuKhamDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idDk', sql.Int, dto.idDk)
        .input('ngay', sql.Date, dto.ngayKham)
        .input('cao', sql.Decimal(5, 1), dto.chieuCao ?? null)
        .input('nang', sql.Decimal(5, 1), dto.canNang ?? null)
        .query<{ ID_PK: number }>(`
          INSERT INTO dbo.PHIEU_KHAM (ID_HV, ID_DK, NgayKham, ChieuCao, CanNang)
          OUTPUT inserted.ID_PK
          VALUES (@idHv, @idDk, @ngay, @cao, @nang)`);
      return { idPk: r.recordset[0].ID_PK };
    });
  }

  /** Phiếu đang khám hoặc bị trả lại mới được ghi chỉ tiêu. */
  upsertChiTieu(user: SessionUser, idPk: number, dto: ChiTieuDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertEditable(tx, idPk);
      for (const item of dto.items) {
        await new sql.Request(tx)
          .input('pk', sql.Int, idPk)
          .input('ma', sql.VarChar(20), item.maCt)
          .input('gt', sql.NVarChar(200), item.giaTri)
          .query(`
            MERGE dbo.CHI_TIEU_KHAM AS t
            USING (SELECT @pk AS ID_PK, @ma AS MaCT) AS s
              ON t.ID_PK = s.ID_PK AND t.MaCT = s.MaCT
            WHEN MATCHED THEN UPDATE SET GiaTri = @gt
            WHEN NOT MATCHED THEN INSERT (ID_PK, MaCT, GiaTri) VALUES (@pk, @ma, @gt);`);
      }
      return { idPk, soChiTieu: dto.items.length };
    });
  }

  upsertChuyenKhoa(user: SessionUser, idPk: number, dto: ChuyenKhoaDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertEditable(tx, idPk);
      for (const item of dto.items) {
        await new sql.Request(tx)
          .input('pk', sql.Int, idPk)
          .input('ck', sql.VarChar(10), item.maCk)
          .input('diem', sql.TinyInt, item.diemSo)
          .input('ly', sql.NVarChar(500), item.lyDo ?? null)
          .input('bs', sql.Int, user.idNd)
          .query(`
            MERGE dbo.KET_QUA_CHUYEN_KHOA AS t
            USING (SELECT @pk AS ID_PK, @ck AS MaCK) AS s
              ON t.ID_PK = s.ID_PK AND t.MaCK = s.MaCK
            WHEN MATCHED THEN UPDATE SET DiemSo = @diem, LyDo = @ly, ID_BS = @bs
            WHEN NOT MATCHED THEN INSERT (ID_PK, MaCK, DiemSo, LyDo, ID_BS) VALUES (@pk, @ck, @diem, @ly, @bs);`);
      }
      return { idPk, soChuyenKhoa: dto.items.length };
    });
  }

  /** Bác sĩ gửi phiếu lên chủ nhiệm duyệt. */
  guiDuyet(user: SessionUser, idPk: number, dto: GuiDuyetDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('loai', sql.TinyInt, dto.loaiSucKhoe)
        .input('kl', sql.NVarChar(1000), dto.ketLuan ?? null)
        .input('bs', sql.Int, user.idNd)
        .query(`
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

  duyet(user: SessionUser, idPk: number, dto: DuyetDto) {
    return withSession(this.pool, user, async (tx) => {
      await new sql.Request(tx)
        .input('ID_PK', sql.Int, idPk)
        .input('ID_CN', sql.Int, user.idNd)
        .input('LoaiSucKhoe', sql.TinyInt, dto.loaiSucKhoe)
        .input('KetLuan', sql.NVarChar(1000), dto.ketLuan ?? null)
        .execute('dbo.usp_DuyetPhieuKham');
      return { idPk, trangThai: 'DA_DUYET' };
    });
  }

  /**
   * Sửa phiếu đã duyệt: bắt buộc có lý do. Lý do đặt vào SESSION_CONTEXT
   * để trigger trg_PhieuKham_KhoaSauDuyet cho phép sửa và ghi NHAT_KY.
   */
  suaPhieuDaDuyet(user: SessionUser, idPk: number, dto: SuaPhieuDaDuyetDto) {
    return withSession(this.pool, user, async (tx) => {
      const cur = await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .query<{ TrangThai: string }>(`SELECT TrangThai FROM dbo.PHIEU_KHAM WHERE ID_PK = @id`);
      if (cur.recordset.length === 0) throw new NotFoundException('Không tìm thấy phiếu');
      if (cur.recordset[0].TrangThai !== 'DA_DUYET') {
        throw new BadRequestException('Chỉ sửa phiếu đã duyệt bằng thao tác này');
      }
      await new sql.Request(tx)
        .input('ly', sql.NVarChar(500), dto.lyDo)
        .query(`EXEC sp_set_session_context N'LY_DO_SUA', @ly;`);
      await new sql.Request(tx)
        .input('id', sql.Int, idPk)
        .input('loai', sql.TinyInt, dto.loaiSucKhoe ?? null)
        .input('kl', sql.NVarChar(1000), dto.ketLuan ?? null)
        .query(`
          UPDATE dbo.PHIEU_KHAM
          SET LoaiSucKhoe = ISNULL(@loai, LoaiSucKhoe), KetLuan = ISNULL(@kl, KetLuan)
          WHERE ID_PK = @id`);
      return { idPk, daSua: true };
    });
  }

  createDonThuoc(user: SessionUser, dto: DonThuocDto) {
    if ((dto.idLk === undefined) === (dto.idBa === undefined)) {
      throw new BadRequestException('Đơn thuốc phải thuộc đúng một lượt khám (idLk) hoặc một bệnh án (idBa)');
    }
    return withSession(this.pool, user, async (tx) => {
      const head = await new sql.Request(tx)
        .input('idHv', sql.Int, dto.idHv)
        .input('idLk', sql.Int, dto.idLk ?? null)
        .input('idBa', sql.Int, dto.idBa ?? null)
        .input('bs', sql.Int, user.idNd)
        .input('ghiChu', sql.NVarChar(500), dto.ghiChu ?? null)
        .query<{ ID_DT: number }>(`
          INSERT INTO dbo.DON_THUOC (ID_HV, ID_LK, ID_BA, ID_BS, GhiChu)
          OUTPUT inserted.ID_DT
          VALUES (@idHv, @idLk, @idBa, @bs, @ghiChu)`);
      const idDt = head.recordset[0].ID_DT;
      for (const t of dto.thuoc) {
        await new sql.Request(tx)
          .input('dt', sql.Int, idDt)
          .input('stt', sql.TinyInt, t.stt)
          .input('ten', sql.NVarChar(200), t.tenThuoc)
          .input('hl', sql.NVarChar(50), t.hamLuong ?? null)
          .input('ld', sql.NVarChar(100), t.lieuDung ?? null)
          .input('dd', sql.NVarChar(50), t.duongDung ?? null)
          .input('sn', sql.TinyInt, t.soNgayDung)
          .query(`
            INSERT INTO dbo.CHI_TIET_DON_THUOC (ID_DT, STT, TenThuoc, HamLuong, LieuDung, DuongDung, SoNgayDung)
            VALUES (@dt, @stt, @ten, @hl, @ld, @dd, @sn)`);
      }
      return { idDt };
    });
  }

  /** Phiếu chỉ sửa được khi chưa duyệt. */
  private async assertEditable(tx: sql.Transaction, idPk: number): Promise<void> {
    const r = await new sql.Request(tx)
      .input('id', sql.Int, idPk)
      .query<{ TrangThai: string }>(`SELECT TrangThai FROM dbo.PHIEU_KHAM WHERE ID_PK = @id`);
    if (r.recordset.length === 0) throw new NotFoundException('Không tìm thấy phiếu');
    if (r.recordset[0].TrangThai === 'DA_DUYET') {
      throw new ConflictException('Phiếu đã duyệt, không sửa được bằng thao tác này');
    }
  }
}
