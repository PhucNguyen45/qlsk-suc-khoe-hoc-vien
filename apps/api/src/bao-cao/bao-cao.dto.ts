import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class LoaiSucKhoeQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) idDk?: number;
}

export class NhomBenhQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(2000) @Max(2100) nam?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(12) thang?: number;
}

export class TongHopQuery {
  @Type(() => Number) @IsInt() @Min(1) idDk!: number;
}
