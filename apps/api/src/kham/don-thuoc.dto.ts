import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../common/transforms';

export class DonThuocQuery {
  @IsOptional() @Type(() => Number) @IsInt() idLk?: number;
  @IsOptional() @Type(() => Number) @IsInt() idHv?: number;
  @IsOptional() @Type(() => Number) @IsInt() idBa?: number;
}

export class ThuocItemDto {
  @IsInt() @Min(1) @Max(255) stt!: number;
  @Trim() @IsString() @MinLength(1) @MaxLength(200) tenThuoc!: string;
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
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ThuocItemDto)
  thuoc!: ThuocItemDto[];
}
