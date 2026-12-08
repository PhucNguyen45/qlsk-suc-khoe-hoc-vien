import type { MucDo } from '../../types/schema';

// Cùng ngưỡng với cảnh báo của Bệnh xá (DSS02): khẩn 4 giờ, thường 24 giờ kể từ lúc lập
const HAN_GIO: Record<MucDo, number> = { KHAN: 4, THUONG: 24 };

export function hanTiepNhan(ngayTao: string, mucDo: MucDo): Date {
  return new Date(new Date(ngayTao).getTime() + HAN_GIO[mucDo] * 3_600_000);
}
