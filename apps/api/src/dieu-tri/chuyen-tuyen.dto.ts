import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PagingQuery } from '../common/paging';
import { Trim } from '../common/transforms';

export const TRANG_THAI_GCT = ['CHO_DUYET', 'DA_DUYET', 'DA_CHUYEN', 'HOAN_THANH', 'HUY'] as const;
export type TrangThaiGct = (typeof TRANG_THAI_GCT)[number];

export class ChuyenTuyenQuery extends PagingQuery {
  @IsOptional() @IsIn(TRANG_THAI_GCT) trangThai?: TrangThaiGct;
  @IsOptional() @Type(() => Number) @IsInt() idLk?: number;
}

export class NguonQuery {
  @Type(() => Number) @IsInt() idHv!: number;
}

/** Nội dung giấy: sửa được khi còn chờ duyệt. */
export class SuaGiayDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(100) noiChuyenDen!: string;
  @Trim() @IsString() @MinLength(1) @MaxLength(500) lyDoChuyen!: string;
  @IsOptional() @IsString() @MaxLength(500) tinhTrangHienTai?: string;
  @IsOptional() @IsString() @MaxLength(100) phuongTien?: string;
}

export class CreateGiayDto extends SuaGiayDto {
  @IsInt() idHv!: number;
  @IsOptional() @IsInt() idLk?: number;
  @IsOptional() @IsInt() idBa?: number;
}

export class KetQuaChuyenDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(500) chanDoan!: string;
  @IsOptional() @IsString() @MaxLength(400) loiDan?: string;
  @IsOptional() @IsString() @MaxLength(150) nhomBenh?: string;
}
