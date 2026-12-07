import { IsBoolean, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateYeuCauDto {
  @IsInt() idHv!: number;
  @IsString() @MinLength(1) @MaxLength(500) trieuChung!: string;
  @IsOptional() @IsIn(['THUONG', 'KHAN']) mucDo?: 'THUONG' | 'KHAN';
  @IsOptional() @IsDateString() ngayBatDauTrieuChung?: string;
  @IsOptional() @IsNumber() @Min(30) @Max(45) nhietDo?: number;
  @IsOptional() @IsInt() mach?: number;
  @IsOptional() @Matches(/^\d{2,3}\/\d{2,3}$/, { message: 'Huyết áp dạng 120/80' }) @MaxLength(10) huyetAp?: string;
  @IsOptional() @IsString() @MaxLength(500) tienSuBoSung?: string;
}

export class TrangThaiYeuCauDto {
  @IsIn(['DA_GUI', 'DA_TIEP_NHAN', 'TRA_LAI', 'DANG_KHAM', 'DA_CO_KET_QUA', 'DA_HUY'])
  trangThaiMoi!: string;
  @IsOptional() @IsString() @MaxLength(500) lyDo?: string;
}

export class KetQuaTomTatDto {
  @IsString() @MinLength(1) @MaxLength(500) ketLuanChung!: string;
  @IsOptional() @IsString() @MaxLength(500) loiDan?: string;
  @IsBoolean() canTheoDoi!: boolean;
  @IsBoolean() canChuyenTuyen!: boolean;
  @IsOptional() @IsInt() idLk?: number;
}
