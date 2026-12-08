import { useState } from 'react';
import { useList } from '../../hooks/useList';
import type { BenhAn, GiayChuyen, LuotKham } from '../../types/schema';

export type Huong = 'cho' | 'nhap' | 'chuyen';

/** Hướng xử trí đang xem; chưa chọn thì suy ra từ hồ sơ đã lập cho lượt khám. */
export function useXuTri(luotKham: LuotKham) {
  const [chon, setHuong] = useState<Huong>();
  const benhAn = useList<BenhAn>('benh-an', `/benh-an?idLk=${luotKham.ID_LK}`);
  const giay = useList<GiayChuyen>('chuyen-tuyen', `/chuyen-tuyen?idLk=${luotKham.ID_LK}`);
  const ba = benhAn.data?.[0];
  const conHieuLuc = giay.data?.filter((g) => g.TrangThai !== 'HUY') ?? [];
  const macDinh: Huong = ba
    ? 'nhap'
    : conHieuLuc.length
      ? 'chuyen'
      : luotKham.LoaiKham === 'NOI_TRU'
        ? 'nhap'
        : 'cho';
  return { huong: chon ?? macDinh, setHuong, benhAn: ba, giay: conHieuLuc };
}
