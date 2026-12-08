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

class HoSoDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(100) hoTen!: string;
  @IsDateString() ngaySinh!: string;
  @IsIn(['NAM', 'NU']) gioiTinh!: 'NAM' | 'NU';
  @IsOptional() @IsString() @MaxLength(30) capBac?: string;
  @IsInt() idDv!: number;
  @IsInt() idTd!: number;
  @IsOptional() @IsString() @MaxLength(15) soBHYT?: string;
  @IsOptional() @IsString() @MaxLength(15) sdt?: string;
  @IsOptional() @IsString() @MaxLength(200) diUng?: string;
}

const CCCD = /^\d{12}$/;
const SAI_CCCD = { message: 'Số CCCD phải gồm đúng 12 chữ số' };

export class CreateHocVienDto extends HoSoDto {
  @Matches(CCCD, SAI_CCCD) soCCCD!: string;
}

/** Sửa hồ sơ: không gửi số CCCD nghĩa là giữ số đang có (API không trả số đầy đủ). */
export class UpdateHocVienDto extends HoSoDto {
  @IsOptional() @Matches(CCCD, SAI_CCCD) soCCCD?: string;
}
