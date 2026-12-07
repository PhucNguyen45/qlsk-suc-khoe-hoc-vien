import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { verify } from '@node-rs/argon2';
import sql from 'mssql';
import { DB_POOL } from '../db/db.module';
import type { Role, SessionUser } from '../db/session';

export interface Me extends SessionUser {
  hoTen: string;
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

const SELECT_NGUOI_DUNG = `
  SELECT ID_ND, MatKhauHash, HoTen, VaiTro, ID_TD, TrangThai, SoLanDangNhapSai
  FROM dbo.NGUOI_DUNG`;

const MAX_SAI = 5;

const toMe = (row: NguoiDungRow): Me => ({
  idNd: row.ID_ND,
  hoTen: row.HoTen,
  vaiTro: row.VaiTro,
  idTd: row.ID_TD,
});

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
      .query<NguoiDungRow>(`${SELECT_NGUOI_DUNG} WHERE TenDangNhap = @tk`);
    const row = r.recordset[0];
    const sai = () => new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');

    if (!row) throw sai();
    if (row.TrangThai === 'KHOA') {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }

    if (!(await verify(row.MatKhauHash, matKhau))) {
      if ((await this.ghiNhanSai(row.ID_ND)) >= MAX_SAI) {
        throw new UnauthorizedException('Tài khoản đã bị khóa do nhập sai nhiều lần');
      }
      throw sai();
    }

    if (row.SoLanDangNhapSai !== 0) {
      await this.pool
        .request()
        .input('id', sql.Int, row.ID_ND)
        .query(`UPDATE dbo.NGUOI_DUNG SET SoLanDangNhapSai = 0 WHERE ID_ND = @id`);
    }

    const user = toMe(row);
    const token = await this.jwt.signAsync({ sub: user.idNd });
    return { token, user };
  }

  /** Đọc lại người dùng từ CSDL mỗi request, để khóa tài khoản có hiệu lực ngay. */
  async loadActiveUser(idNd: number): Promise<Me | null> {
    const r = await this.pool
      .request()
      .input('id', sql.Int, idNd)
      .query<NguoiDungRow>(`${SELECT_NGUOI_DUNG} WHERE ID_ND = @id AND TrangThai = 'HOAT_DONG'`);
    return r.recordset[0] ? toMe(r.recordset[0]) : null;
  }

  /** Cộng dồn ngay trong câu UPDATE để các lần thử đồng thời không đè số đếm của nhau. */
  private async ghiNhanSai(idNd: number): Promise<number> {
    const r = await this.pool.request().input('id', sql.Int, idNd).input('max', sql.Int, MAX_SAI)
      .query<{ SoLanDangNhapSai: number }>(`
        UPDATE dbo.NGUOI_DUNG
        SET SoLanDangNhapSai = SoLanDangNhapSai + 1,
            TrangThai = CASE WHEN SoLanDangNhapSai + 1 >= @max THEN 'KHOA' ELSE TrangThai END
        OUTPUT inserted.SoLanDangNhapSai
        WHERE ID_ND = @id`);
    return r.recordset[0].SoLanDangNhapSai;
  }
}
