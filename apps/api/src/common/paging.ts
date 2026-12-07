import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PagingQuery {
  @IsOptional() @Transform(({ value }) => Number(value ?? 1)) @IsInt() @Min(1) page: number = 1;
  @IsOptional()
  @Transform(({ value }) => Number(value ?? 20))
  @IsInt()
  @Min(1)
  @Max(100)
  size: number = 20;
}

export const offsetOf = (p: PagingQuery): number => (p.page - 1) * p.size;
