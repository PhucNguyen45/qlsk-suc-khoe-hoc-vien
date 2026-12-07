import type { Role } from '../types/schema';

// Thông tin người dùng đang đăng nhập, lấy từ GET /api/auth/me
export interface Me {
  idNd: number; // NGUOI_DUNG.ID_ND
  hoTen: string; // NGUOI_DUNG.HoTen
  vaiTro: Role; // NGUOI_DUNG.VaiTro
  idTd: number | null; // NGUOI_DUNG.ID_TD (chỉ có khi QUAN_Y_TD)
}
