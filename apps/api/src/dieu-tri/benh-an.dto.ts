import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PagingQuery } from '../common/paging';
import { Trim } from '../common/transforms';

export const TRANG_THAI_BA = ['DANG_DIEU_TRI', 'DA_RA_VIEN', 'DA_CHUYEN_TUYEN'] as const;

export class BenhAnQuery extends PagingQuery {
  @IsOptional() @Type(() => Number) @IsInt() idLk?: number;
  @IsOptional() @IsIn(TRANG_THAI_BA) trangThai?: (typeof TRANG_THAI_BA)[number];
}

export class SuaBenhAnDto {
  @IsOptional() @Trim() @IsString() @MinLength(1) @MaxLength(500) lyDoVaoVien?: string;
  @IsOptional() @IsString() @MaxLength(150) nhomBenh?: string;
  @IsOptional() @IsString() @MaxLength(500) chanDoanVaoVien?: string;
}

export class CreateBenhAnDto {
  @IsInt() idHv!: number;
  @IsOptional() @IsInt() idLk?: number;
  @Trim() @IsString() @MinLength(1) @MaxLength(500) lyDoVaoVien!: string;
  @IsOptional() @IsString() @MaxLength(150) nhomBenh?: string;
  @IsOptional() @IsString() @MaxLength(500) chanDoanVaoVien?: string;
}

export class DienBienDto {
  @IsOptional() @IsInt() @Min(20) @Max(250) mach?: number;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 1 }) @Min(30) @Max(45) nhietDo?: number;
  @IsOptional()
  @Matches(/^\d{2,3}\/\d{2,3}$/, { message: 'Huyết áp dạng 120/80' })
  huyetAp?: string;
  @IsOptional() @IsString() @MaxLength(500) yLenh?: string;
  @IsOptional() @IsString() @MaxLength(500) nhanXet?: string;
}

export class KetThucDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(500) chanDoanRaVien!: string;
  @Trim() @IsString() @MinLength(1) @MaxLength(200) tinhTrangRaVien!: string;
}
