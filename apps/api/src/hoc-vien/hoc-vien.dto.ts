import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Trim } from '../common/transforms';

export class CreateHocVienDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(100) hoTen!: string;
  @IsDateString() ngaySinh!: string;
  @IsIn(['NAM', 'NU']) gioiTinh!: 'NAM' | 'NU';
  @IsOptional() @IsString() @MaxLength(30) capBac?: string;
  @IsInt() idDv!: number;
  @IsInt() idTd!: number;
  @Matches(/^\d{12}$/, { message: 'Số CCCD phải gồm đúng 12 chữ số' }) soCCCD!: string;
  @IsOptional() @IsString() @MaxLength(15) soBHYT?: string;
  @IsOptional() @IsString() @MaxLength(15) sdt?: string;
  @IsOptional() @IsString() @MaxLength(200) diUng?: string;
}
