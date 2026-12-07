import { IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength, Matches, IsBoolean } from 'class-validator';

export class CreateTaiKhoanDto {
  @IsString() @Matches(/^[A-Za-z0-9_.]{3,50}$/, { message: 'Tên đăng nhập chỉ gồm chữ, số, dấu chấm, gạch dưới' }) tenDangNhap!: string;
  @IsString() @MinLength(8) @MaxLength(200) matKhau!: string;
  @IsString() @MinLength(1) @MaxLength(100) hoTen!: string;
  @IsOptional() @IsString() @MaxLength(100) chucDanh?: string;
  @IsIn(['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_TRI', 'QUAN_Y_TD']) vaiTro!: string;
  @IsOptional() @IsInt() idTd?: number;
}

export class UpdateTaiKhoanDto {
  @IsOptional() @IsIn(['HOAT_DONG', 'KHOA']) trangThai?: 'HOAT_DONG' | 'KHOA';
}
