import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../common/transforms';

export class CreateDotKhamDto {
  @Trim() @IsString() @MinLength(1) @MaxLength(150) tenDot!: string;
  @IsIn(['DAU_VAO', 'DINH_KY']) loaiDot!: 'DAU_VAO' | 'DINH_KY';
  @IsDateString() ngayBatDau!: string;
  @IsDateString() ngayKetThuc!: string;
  @IsOptional() @IsDateString() thoiHanXacNhan?: string;
}

export class LichItemDto {
  @IsInt() idTd!: number;
  @IsDateString() ngayGioKham!: string;
}

export class GuiLichDto {
  @ValidateNested({ each: true })
  @Type(() => LichItemDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  lich!: LichItemDto[];
}

export class DoiLichDto {
  @IsDateString() ngayGioKham!: string;
}
