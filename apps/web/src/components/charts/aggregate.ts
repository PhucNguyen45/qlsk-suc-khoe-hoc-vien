import type { BaoCaoNhomBenh } from '../../types/schema';
import type { BarDatum } from './BarList';

/** Nhóm bệnh nhiều lượt nhất; phần còn lại gộp vào "Khác". */
export function theoNhomBenh(rows: BaoCaoNhomBenh[], toiDa = 8): BarDatum[] {
  const tong = new Map<string, number>();
  for (const r of rows) {
    const nhom = r.NhomBenh ?? 'Chưa phân nhóm';
    tong.set(nhom, (tong.get(nhom) ?? 0) + r.SoLuotKham);
  }
  const sapXep = [...tong]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  if (sapXep.length <= toiDa) return sapXep;
  const conLai = sapXep.slice(toiDa - 1).reduce((s, d) => s + d.value, 0);
  return [...sapXep.slice(0, toiDa - 1), { label: 'Khác', value: conLai }];
}
