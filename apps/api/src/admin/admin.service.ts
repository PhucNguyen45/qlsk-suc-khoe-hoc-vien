import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import { offsetOf, sapXep, tiengViet, type PagingQuery } from '../common/paging';
import type {
  CapDonVi,
  CreateDonViDto,
  CreateTaiKhoanDto,
  SuaDonViDto,
  UpdateTaiKhoanDto,
} from './admin.dto';

const SAP_NHAT_KY = {
  ThoiDiem: 'n.ThoiDiem',
  TenDangNhap: 'TenDangNhap',
  HanhDong: 'n.HanhDong',
  BangDuLieu: 'n.BangDuLieu',
  KhoaDuLieu: 'TRY_CAST(n.KhoaDuLieu AS INT)',
  LyDo: tiengViet('n.LyDo'),
};

@Injectable()
export class AdminService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  donVi(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(
        `SELECT ID_DV, TenDV, CapDV, ID_DV_Cha FROM dbo.DON_VI ORDER BY ID_DV`,
      );
      return r.recordset;
    });
  }

  taoDonVi(user: SessionUser, { tenDv, capDv, idCha }: CreateDonViDto) {
    return withSession(this.pool, user, async (tx) => {
      await this.assertDungCap(tx, capDv, idCha);
      await this.assertTenChuaDung(tx, tenDv, idCha ?? null);
      const r = await new sql.Request(tx)
        .input('ten', sql.NVarChar(100), tenDv)
        .input('cap', sql.VarChar(10), capDv)
        .input('cha', sql.Int, idCha ?? null).query<{ ID_DV: number }>(`
          INSERT INTO dbo.DON_VI (TenDV, CapDV, ID_DV_Cha)
          OUTPUT inserted.ID_DV
          VALUES (@ten, @cap, @cha)`);
      return { idDv: r.recordset[0].ID_DV };
    });
  }

  /** Chỉ đổi tên: đổi cấp hay chuyển cha sẽ làm lệch tiểu đoàn đã ghi ở hồ sơ học viên. */
  suaDonVi(user: SessionUser, id: number, { tenDv }: SuaDonViDto) {
    return withSession(this.pool, user, async (tx) => {
      const dv = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .query<{ ID_DV_Cha: number | null }>(`SELECT ID_DV_Cha FROM dbo.DON_VI WHERE ID_DV = @id`);
      if (dv.recordset.length === 0) throw new NotFoundException('Không tìm thấy đơn vị');
      await this.assertTenChuaDung(tx, tenDv, dv.recordset[0].ID_DV_Cha, id);
      await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('ten', sql.NVarChar(100), tenDv)
        .query(`UPDATE dbo.DON_VI SET TenDV = @ten WHERE ID_DV = @id`);
      return { idDv: id };
    });
  }

  /** Schema chỉ buộc tiểu đoàn không có cha; thứ tự tiểu đoàn → đại đội → lớp do đây giữ. */
  private async assertDungCap(tx: sql.Transaction, cap: CapDonVi, idCha?: number) {
    if (cap === 'TIEU_DOAN') {
      if (idCha) throw new BadRequestException('Tiểu đoàn không trực thuộc đơn vị nào');
      return;
    }
    const capCha = cap === 'DAI_DOI' ? 'TIEU_DOAN' : 'DAI_DOI';
    const r = await new sql.Request(tx)
      .input('id', sql.Int, idCha ?? null)
      .input('cap', sql.VarChar(10), capCha)
      .query(`SELECT 1 AS ok FROM dbo.DON_VI WHERE ID_DV = @id AND CapDV = @cap`);
    if (r.recordset.length === 0) {
      throw new BadRequestException(
        cap === 'DAI_DOI' ? 'Đại đội phải thuộc một tiểu đoàn' : 'Lớp phải thuộc một đại đội',
      );
    }
  }

  // Không có chỉ mục duy nhất trong schema: khóa phạm vi để hai lần thêm cùng lúc không lọt
  private async assertTenChuaDung(
    tx: sql.Transaction,
    ten: string,
    idCha: number | null,
    boQua = 0,
  ) {
    const r = await new sql.Request(tx)
      .input('ten', sql.NVarChar(100), ten)
      .input('cha', sql.Int, idCha)
      .input('id', sql.Int, boQua).query(`
        SELECT 1 AS ok FROM dbo.DON_VI WITH (UPDLOCK, HOLDLOCK)
        WHERE TenDV = @ten AND ISNULL(ID_DV_Cha, 0) = ISNULL(@cha, 0) AND ID_DV <> @id`);
    if (r.recordset.length > 0) {
      throw new ConflictException(`Đã có đơn vị tên "${ten}" ở cùng cấp này`);
    }
  }

  listTaiKhoan(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`
        SELECT ID_ND, TenDangNhap, HoTen, ChucDanh, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai
        FROM dbo.NGUOI_DUNG ORDER BY ID_ND DESC`);
      return r.recordset;
    });
  }

  async createTaiKhoan(user: SessionUser, dto: CreateTaiKhoanDto) {
    // Ràng buộc CK_NGUOI_DUNG_QYTD: chỉ QUAN_Y_TD có ID_TD
    if (dto.vaiTro === 'QUAN_Y_TD' && !dto.idTd) {
      throw new BadRequestException('Quân y tiểu đoàn phải gắn với một tiểu đoàn (idTd)');
    }
    if (dto.vaiTro !== 'QUAN_Y_TD' && dto.idTd) {
      throw new BadRequestException('Chỉ quân y tiểu đoàn mới có idTd');
    }
    const matKhauHash = await hash(dto.matKhau);
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('tk', sql.VarChar(50), dto.tenDangNhap)
        .input('mk', sql.VarChar(255), matKhauHash)
        .input('ht', sql.NVarChar(100), dto.hoTen)
        .input('cd', sql.NVarChar(100), dto.chucDanh ?? null)
        .input('vt', sql.VarChar(20), dto.vaiTro)
        .input('td', sql.Int, dto.idTd ?? null).query<{ ID_ND: number }>(`
          INSERT INTO dbo.NGUOI_DUNG (TenDangNhap, MatKhauHash, HoTen, ChucDanh, VaiTro, ID_TD)
          OUTPUT inserted.ID_ND
          VALUES (@tk, @mk, @ht, @cd, @vt, @td)`);
      return { idNd: r.recordset[0].ID_ND };
    });
  }

  updateTaiKhoan(user: SessionUser, id: number, dto: UpdateTaiKhoanDto) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('id', sql.Int, id)
        .input('tt', sql.VarChar(10), dto.trangThai ?? null).query(`
          UPDATE dbo.NGUOI_DUNG
          SET TrangThai = ISNULL(@tt, TrangThai),
              SoLanDangNhapSai = CASE WHEN @tt = 'HOAT_DONG' THEN 0 ELSE SoLanDangNhapSai END
          WHERE ID_ND = @id`);
      if (r.rowsAffected[0] === 0) throw new NotFoundException('Không tìm thấy tài khoản');
      return { idNd: id, trangThai: dto.trangThai ?? null };
    });
  }

  /** Thủ tục và trigger chỉ ghi ID_ND, nên tên đăng nhập lấy từ NGUOI_DUNG. */
  nhatKy(user: SessionUser, paging: PagingQuery) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('off', sql.Int, offsetOf(paging))
        .input('size', sql.Int, paging.size).query(`
          SELECT n.ID_NK, n.ThoiDiem, n.ID_ND, COALESCE(n.TenDangNhap, u.TenDangNhap) AS TenDangNhap,
                 n.HanhDong, n.BangDuLieu, n.KhoaDuLieu, n.LyDo, n.ChiTiet
          FROM dbo.NHAT_KY AS n
          LEFT JOIN dbo.NGUOI_DUNG AS u ON u.ID_ND = n.ID_ND
          ORDER BY ${sapXep(paging, SAP_NHAT_KY, ['n.ID_NK DESC'])}
          OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }
}
