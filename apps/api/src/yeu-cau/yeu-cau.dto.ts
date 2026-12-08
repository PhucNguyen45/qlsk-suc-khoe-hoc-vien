import {
  IsBoolean,
  IsDateString,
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
import { Trim } from '../common/transforms';

/** Các mục của giấy đề nghị khám; để trống khi bổ sung nghĩa là giữ nội dung cũ. */
export class BoSungYeuCauDto {
  @IsOptional() @Trim() @IsString() @MinLength(1) @MaxLength(500) trieuChung?: string;
  @IsOptional() @IsIn(['THUONG', 'KHAN']) mucDo?: 'THUONG' | 'KHAN';
  @IsOptional() @IsDateString() ngayBatDauTrieuChung?: string;
  @IsOptional() @IsNumber() @Min(35) @Max(43) nhietDo?: number;
  @IsOptional() @IsInt() @Min(0) @Max(255) mach?: number; // TINYINT
  @IsOptional()
  @Matches(/^\d{2,3}\/\d{2,3}$/, { message: 'Huyết áp dạng 120/80' })
  @MaxLength(10)
  huyetAp?: string;
  @IsOptional() @IsString() @MaxLength(500) tienSuBoSung?: string;
}

export class CreateYeuCauDto extends BoSungYeuCauDto {
  @IsInt() idHv!: number;
  @Trim() @IsString() @MinLength(1) @MaxLength(500) declare trieuChung: string;
}

export class TrangThaiYeuCauDto {
  @IsIn(['DA_GUI', 'DA_TIEP_NHAN', 'TRA_LAI', 'DANG_KHAM', 'DA_CO_KET_QUA', 'DA_HUY'])
  trangThaiMoi!: string;
  @IsOptional() @Trim() @IsString() @MaxLength(500) lyDo?: string;
}

export class KetQuaTomTatDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(500) ketLuanChung!: string;
  @IsOptional() @IsString() @MaxLength(500) loiDan?: string;
  @IsBoolean() canTheoDoi!: boolean;
  @IsBoolean() canChuyenTuyen!: boolean;
  @IsOptional() @IsInt() idLk?: number;
}
