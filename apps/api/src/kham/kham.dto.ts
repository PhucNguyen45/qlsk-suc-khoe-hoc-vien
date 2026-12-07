import { ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateNested, IsNumber } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateLuotKhamDto {
  @IsInt() idHv!: number;
  @IsOptional() @IsInt() idYc?: number;
  @IsIn(['NGOAI_TRU', 'NOI_TRU']) loaiKham!: 'NGOAI_TRU' | 'NOI_TRU';
  @IsOptional() @IsString() @MaxLength(500) trieuChung?: string;
  @IsOptional() @IsString() @MaxLength(150) nhomBenh?: string;
  @IsOptional() @IsString() @MaxLength(500) chanDoan?: string;
}

export class CreatePhieuKhamDto {
  @IsInt() idHv!: number;
  @IsInt() idDk!: number;
  @IsDateString() ngayKham!: string;
  @IsOptional() @IsNumber() @Min(0) @Max(999) chieuCao?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(999) canNang?: number;
}

export class ChiTieuItemDto {
  @IsString() @MinLength(1) @MaxLength(20) maCt!: string;
  @IsString() @MaxLength(200) giaTri!: string;
}

export class ChiTieuDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100) @ValidateNested({ each: true }) @Type(() => ChiTieuItemDto)
  items!: ChiTieuItemDto[];
}

export class ChuyenKhoaItemDto {
  @IsString() @MinLength(1) @MaxLength(10) maCk!: string;
  @IsInt() @Min(1) @Max(6) diemSo!: number;
  @IsOptional() @IsString() @MaxLength(500) lyDo?: string;
}

export class ChuyenKhoaDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => ChuyenKhoaItemDto)
  items!: ChuyenKhoaItemDto[];
}

export class GuiDuyetDto {
  @IsInt() @Min(1) @Max(6) loaiSucKhoe!: number;
  @IsOptional() @IsString() @MaxLength(1000) ketLuan?: string;
}

export class DuyetDto extends GuiDuyetDto {}

export class SuaPhieuDaDuyetDto {
  // Trim trước khi kiểm tra: lý do toàn khoảng trắng coi như không có lý do
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString() @MinLength(1) @MaxLength(500) lyDo!: string;
  @IsOptional() @IsInt() @Min(1) @Max(6) loaiSucKhoe?: number;
  @IsOptional() @IsString() @MaxLength(1000) ketLuan?: string;
}

export class ThuocItemDto {
  @IsInt() @Min(1) @Max(255) stt!: number;
  @IsString() @MinLength(1) @MaxLength(200) tenThuoc!: string;
  @IsOptional() @IsString() @MaxLength(50) hamLuong?: string;
  @IsOptional() @IsString() @MaxLength(100) lieuDung?: string;
  @IsOptional() @IsString() @MaxLength(50) duongDung?: string;
  @IsInt() @Min(1) @Max(255) soNgayDung!: number;
}

export class DonThuocDto {
  @IsInt() idHv!: number;
  @IsOptional() @IsInt() idLk?: number;
  @IsOptional() @IsInt() idBa?: number;
  @IsOptional() @IsString() @MaxLength(500) ghiChu?: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => ThuocItemDto)
  thuoc!: ThuocItemDto[];
}
