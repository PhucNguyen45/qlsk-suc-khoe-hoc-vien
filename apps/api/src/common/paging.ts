import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PagingQuery {
  @IsOptional() @Transform(({ value }) => Number(value ?? 1)) @IsInt() @Min(1) page: number = 1;
  @IsOptional()
  @Transform(({ value }) => Number(value ?? 20))
  @IsInt()
  @Min(1)
  @Max(100)
  size: number = 20;
  /** Tên cột muốn sắp, như tên trường trả về. */
  @IsOptional() @IsString() sap?: string;
  @IsOptional() @IsIn(['asc', 'desc']) chieu?: 'asc' | 'desc';
}

export const offsetOf = (p: PagingQuery): number => (p.page - 1) * p.size;

/** Chữ tiếng Việt: sắp theo bảng chữ cái tiếng Việt. */
export const tiengViet = (cot: string) => `${cot} COLLATE Vietnamese_CI_AS`;

const tenCot = (bieuThuc: string) => bieuThuc.replace(/ (COLLATE \w+|ASC|DESC)/g, '');

/**
 * Mệnh đề ORDER BY theo cột người dùng chọn. Chỉ cột có trong `cot` được đưa vào câu lệnh;
 * `macDinh` là thứ tự khi không chọn, đồng thời phá hòa để phân trang ổn định.
 */
export function sapXep(q: PagingQuery, cot: Record<string, string>, macDinh: string[]): string {
  const chon = q.sap && Object.hasOwn(cot, q.sap) ? cot[q.sap] : undefined;
  if (!chon) return macDinh.join(', ');
  const chieu = q.chieu === 'desc' ? 'DESC' : 'ASC';
  // SQL Server không cho một cột xuất hiện hai lần trong ORDER BY
  const phaHoa = macDinh.filter((m) => tenCot(m) !== tenCot(chon));
  return [`${chon} ${chieu}`, ...phaHoa].join(', ');
}
