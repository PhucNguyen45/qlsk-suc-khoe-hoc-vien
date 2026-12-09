import { IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength, Matches } from 'class-validator';
import { Trim } from '../common/transforms';
import { ROLES, type Role } from '../db/session';

export class CreateTaiKhoanDto {
  @IsString()
  @Matches(/^[A-Za-z0-9_.]{3,50}$/, {
    message: 'Tên đăng nhập chỉ gồm chữ, số, dấu chấm, gạch dưới',
  })
  tenDangNhap!: string;
  @IsString() @MinLength(8) @MaxLength(200) matKhau!: string;
  @Trim() @IsString() @MinLength(1) @MaxLength(100) hoTen!: string;
  @IsOptional() @IsString() @MaxLength(100) chucDanh?: string;
  @IsIn(ROLES) vaiTro!: Role;
  @IsOptional() @IsInt() idTd?: number;
}

export class UpdateTaiKhoanDto {
  @IsOptional() @IsIn(['HOAT_DONG', 'KHOA']) trangThai?: 'HOAT_DONG' | 'KHOA';
}

export const CAP_DON_VI = ['TIEU_DOAN', 'DAI_DOI', 'LOP'] as const;
export type CapDonVi = (typeof CAP_DON_VI)[number];

export class SuaDonViDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(100) tenDv!: string;
}

export class CreateDonViDto extends SuaDonViDto {
  @IsIn(CAP_DON_VI) capDv!: CapDonVi;
  @IsOptional() @IsInt() idCha?: number;
}
