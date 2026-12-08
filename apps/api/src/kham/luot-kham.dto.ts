import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { PagingQuery } from '../common/paging';

export class LuotKhamQuery extends PagingQuery {
  @IsOptional() @Type(() => Number) @IsInt() idHv?: number;
  @IsOptional() @Type(() => Number) @IsInt() idYc?: number;
  @IsOptional() @Type(() => Number) @IsInt() idLk?: number;
}

export class CreateLuotKhamDto {
  @IsInt() idHv!: number;
  @IsOptional() @IsInt() idYc?: number;
  @IsIn(['NGOAI_TRU', 'NOI_TRU']) loaiKham!: 'NGOAI_TRU' | 'NOI_TRU';
  @IsOptional() @IsString() @MaxLength(500) trieuChung?: string;
  @IsOptional() @IsString() @MaxLength(150) nhomBenh?: string;
  @IsOptional() @IsString() @MaxLength(500) chanDoan?: string;
}
