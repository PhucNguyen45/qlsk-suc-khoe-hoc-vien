import type { ColumnsType } from 'antd/es/table';

const trong = (v: unknown) => v === null || v === undefined || v === '';

/** So hai ô: số theo giá trị, chữ theo tiếng Việt ("Lớp 2" trước "Lớp 10"), ô trống xếp cuối. */
export function soSanh(a: unknown, b: unknown): number {
  if (trong(a) || trong(b)) return Number(trong(a)) - Number(trong(b));
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'vi', { numeric: true });
}

/** Cho mọi cột có dữ liệu (có dataIndex) sắp xếp được trên các dòng đang có. */
export function coSapXep<T>(columns: ColumnsType<T>): ColumnsType<T> {
  return columns.map((c) => {
    if (!('dataIndex' in c) || !c.dataIndex) return c;
    const cot = c.dataIndex as keyof T;
    return { sorter: (a: T, b: T) => soSanh(a[cot], b[cot]), ...c };
  });
}
