import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { verify } from '@node-rs/argon2';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import type { Role } from '../db/session';

export interface Me {
  idNd: number;
  hoTen: string;
  vaiTro: Role;
  idTd: number | null;
}

interface NguoiDungRow {
  ID_ND: number;
  MatKhauHash: string;
  HoTen: string;
  VaiTro: Role;
  ID_TD: number | null;
  TrangThai: 'HOAT_DONG' | 'KHOA';
  SoLanDangNhapSai: number;
}

const MAX_SAI = 5;

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB_POOL) private readonly pool: sql.ConnectionPool,
    private readonly jwt: JwtService,
  ) {}

  /** Đăng nhập: khóa sau MAX_SAI lần sai liên tiếp (NGUOI_DUNG.SoLanDangNhapSai). */
  async login(tenDangNhap: string, matKhau: string): Promise<{ token: string; user: Me }> {
    const r = await this.pool
      .request()
      .input('tk', sql.VarChar(50), tenDangNhap)
      .query<NguoiDungRow>(`
        SELECT ID_ND, MatKhauHash, HoTen, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai
        FROM dbo.NGUOI_DUNG WHERE TenDangNhap = @tk`);
    const row = r.recordset[0];
    const sai = () => new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');

    if (!row) throw sai();
    if (row.TrangThai === 'KHOA') {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }

    const ok = await verify(row.MatKhauHash, matKhau);
    if (!ok) {
      const soSai = row.SoLanDangNhapSai + 1;
      await this.pool
        .request()
        .input('id', sql.Int, row.ID_ND)
        .input('sai', sql.TinyInt, soSai)
        .input('khoa', sql.VarChar(10), soSai >= MAX_SAI ? 'KHOA' : 'HOAT_DONG')
        .query(`UPDATE dbo.NGUOI_DUNG SET SoLanDangNhapSai = @sai, TrangThai = @khoa WHERE ID_ND = @id`);
      if (soSai >= MAX_SAI) throw new UnauthorizedException('Tài khoản đã bị khóa do nhập sai nhiều lần');
      throw sai();
    }

    if (row.SoLanDangNhapSai !== 0) {
      await this.pool
        .request()
        .input('id', sql.Int, row.ID_ND)
        .query(`UPDATE dbo.NGUOI_DUNG SET SoLanDangNhapSai = 0 WHERE ID_ND = @id`);
    }

    const user: Me = { idNd: row.ID_ND, hoTen: row.HoTen, vaiTro: row.VaiTro, idTd: row.ID_TD };
    const token = await this.jwt.signAsync({ sub: user.idNd, vaiTro: user.vaiTro, idTd: user.idTd });
    return { token, user };
  }

  /** Đọc lại người dùng từ CSDL mỗi request, để khóa tài khoản có hiệu lực ngay. */
  async loadActiveUser(idNd: number): Promise<Me | null> {
    const r = await this.pool
      .request()
      .input('id', sql.Int, idNd)
      .query<NguoiDungRow>(`
        SELECT ID_ND, MatKhauHash, HoTen, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai
        FROM dbo.NGUOI_DUNG WHERE ID_ND = @id AND TrangThai = 'HOAT_DONG'`);
    const row = r.recordset[0];
    if (!row) return null;
    return { idNd: row.ID_ND, hoTen: row.HoTen, vaiTro: row.VaiTro, idTd: row.ID_TD };
  }
}
