import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import { withSession, type SessionUser } from '../db/session';
import type { CreateTaiKhoanDto, UpdateTaiKhoanDto } from './admin.dto';

@Injectable()
export class AdminService {
  constructor(@Inject(DB_POOL) private readonly pool: sql.ConnectionPool) {}

  donVi(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`SELECT ID_DV, TenDV, CapDV, ID_DV_Cha FROM dbo.DON_VI ORDER BY ID_DV`);
      return r.recordset;
    });
  }

  listTaiKhoan(user: SessionUser) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx).query(`
        SELECT ID_ND, TenDangNhap, HoTen, ChucDanh, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai
        FROM dbo.NGUOI_DUNG ORDER BY ID_ND`);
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
        .input('td', sql.Int, dto.idTd ?? null)
        .query<{ ID_ND: number }>(`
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
        .input('tt', sql.VarChar(10), dto.trangThai ?? null)
        .query(`
          UPDATE dbo.NGUOI_DUNG
          SET TrangThai = ISNULL(@tt, TrangThai),
              SoLanDangNhapSai = CASE WHEN @tt = 'HOAT_DONG' THEN 0 ELSE SoLanDangNhapSai END
          WHERE ID_ND = @id`);
      if (r.rowsAffected[0] === 0) throw new NotFoundException('Không tìm thấy tài khoản');
      return { idNd: id, trangThai: dto.trangThai ?? null };
    });
  }

  nhatKy(user: SessionUser, page: number, size: number) {
    return withSession(this.pool, user, async (tx) => {
      const r = await new sql.Request(tx)
        .input('off', sql.Int, (page - 1) * size)
        .input('size', sql.Int, size)
        .query(`SELECT * FROM dbo.NHAT_KY ORDER BY ID_NK DESC OFFSET @off ROWS FETCH NEXT @size ROWS ONLY`);
      return r.recordset;
    });
  }
}
