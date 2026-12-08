import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../common/transforms';
import { PagingQuery } from '../common/paging';

export class PhieuKhamQuery extends PagingQuery {
  @IsOptional() @IsIn(['DANG_KHAM', 'CHO_DUYET', 'DA_DUYET', 'TRA_LAI']) trangThai?: string;
}

/** Ngày khám và thể lực, sửa được khi phiếu chưa gửi duyệt. */
export class TheLucDto {
  @IsDateString() ngayKham!: string;
  @IsOptional() @IsNumber() @Min(100) @Max(220) chieuCao?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(200) canNang?: number;
}

export class CreatePhieuKhamDto {
  @IsInt() idHv!: number;
  @IsInt() idDk!: number;
  @IsDateString() ngayKham!: string;
  @IsOptional() @IsNumber() @Min(100) @Max(220) chieuCao?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(200) canNang?: number;
}

export class ChiTieuItemDto {
  @IsString() @MinLength(1) @MaxLength(20) maCt!: string;
  @IsString() @MaxLength(200) giaTri!: string;
}

export class ChiTieuDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ChiTieuItemDto)
  items!: ChiTieuItemDto[];
}

export class ChuyenKhoaItemDto {
  @IsString() @MinLength(1) @MaxLength(10) maCk!: string;
  @IsInt() @Min(1) @Max(6) diemSo!: number;
  @IsOptional() @IsString() @MaxLength(500) lyDo?: string;
}

export class ChuyenKhoaDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ChuyenKhoaItemDto)
  items!: ChuyenKhoaItemDto[];
}

/** Kết luận phiếu, dùng khi bác sĩ gửi duyệt và khi chủ nhiệm duyệt. */
export class KetLuanPhieuDto {
  @IsInt() @Min(1) @Max(6) loaiSucKhoe!: number;
  @IsOptional() @IsString() @MaxLength(500) ketLuan?: string; // PHIEU_KHAM.KetLuan NVARCHAR(500)
}

export class SuaPhieuDaDuyetDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(500) lyDo!: string;
  @IsOptional() @IsInt() @Min(1) @Max(6) loaiSucKhoe?: number;
  @IsOptional() @IsString() @MaxLength(500) ketLuan?: string;
}

export class TraLaiPhieuDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(500) lyDo!: string;
}
