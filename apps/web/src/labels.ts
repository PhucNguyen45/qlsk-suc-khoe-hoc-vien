// Tên hiển thị của các mã trong CSDL. Mã gốc vẫn dùng khi gọi API.
import type {
  GioiTinh,
  LoaiDot,
  LoaiKham,
  TrangThaiBenhAn,
  TrangThaiGiay,
  MucDo,
  TrangThaiDot,
  TrangThaiNguoiDung,
  TrangThaiPhieu,
  TrangThaiXacNhanLich,
  TrangThaiYeuCau,
} from './types/schema';

export interface Label {
  text: string;
  color?: string;
}

export const TRANG_THAI_YEU_CAU: Record<TrangThaiYeuCau, Label> = {
  DA_GUI: { text: 'Đã gửi', color: 'blue' },
  DA_TIEP_NHAN: { text: 'Đã tiếp nhận', color: 'cyan' },
  DANG_KHAM: { text: 'Đang khám', color: 'gold' },
  DA_CO_KET_QUA: { text: 'Đã có kết quả', color: 'green' },
  TRA_LAI: { text: 'Bị trả lại', color: 'orange' },
  DA_HUY: { text: 'Đã hủy' },
};

export const MUC_DO: Record<MucDo, Label> = {
  THUONG: { text: 'Thường' },
  KHAN: { text: 'Khẩn', color: 'red' },
};

export const LOAI_DOT: Record<LoaiDot, Label> = {
  DAU_VAO: { text: 'Khám đầu vào' },
  DINH_KY: { text: 'Khám định kỳ' },
};

export const TRANG_THAI_DOT: Record<TrangThaiDot, Label> = {
  NHAP: { text: 'Nháp' },
  DA_GUI: { text: 'Đã gửi lịch', color: 'blue' },
  DANG_KHAM: { text: 'Đang khám', color: 'gold' },
  DA_DONG: { text: 'Đã đóng' },
};

export const XAC_NHAN_LICH: Record<TrangThaiXacNhanLich, Label> = {
  CHO_XAC_NHAN: { text: 'Chờ xác nhận', color: 'orange' },
  DA_XAC_NHAN: { text: 'Đã xác nhận', color: 'green' },
};

export const TRANG_THAI_PHIEU: Record<TrangThaiPhieu, Label> = {
  DANG_KHAM: { text: 'Đang khám', color: 'gold' },
  CHO_DUYET: { text: 'Chờ duyệt', color: 'orange' },
  DA_DUYET: { text: 'Đã duyệt', color: 'green' },
  TRA_LAI: { text: 'Trả lại', color: 'red' },
};

export const TRANG_THAI_TAI_KHOAN: Record<TrangThaiNguoiDung, Label> = {
  HOAT_DONG: { text: 'Hoạt động', color: 'green' },
  KHOA: { text: 'Đã khóa', color: 'red' },
};

export const LOAI_KHAM: Record<LoaiKham, Label> = {
  NGOAI_TRU: { text: 'Ngoại trú' },
  NOI_TRU: { text: 'Nội trú' },
};

export const GIOI_TINH: Record<GioiTinh, Label> = {
  NAM: { text: 'Nam' },
  NU: { text: 'Nữ' },
};

// NHAT_KY.HanhDong do thủ tục và trigger ghi
export const HANH_DONG: Record<string, Label> = {
  THEM_YEU_CAU: { text: 'Lập yêu cầu khám' },
  CAP_NHAT_YEU_CAU: { text: 'Cập nhật yêu cầu khám' },
  XAC_NHAN_LICH: { text: 'Xác nhận lịch khám' },
  DUYET_PHIEU: { text: 'Duyệt phiếu khám' },
  DUYET_BAO_CAO: { text: 'Duyệt báo cáo', color: 'green' },
  SUA_PHIEU_DA_DUYET: { text: 'Sửa phiếu đã duyệt', color: 'orange' },
  // Do backend ghi
  XEM: { text: 'Xem' },
  THEM: { text: 'Thêm', color: 'blue' },
  SUA: { text: 'Sửa', color: 'gold' },
  XOA: { text: 'Xóa', color: 'red' },
  GUI_DUYET: { text: 'Gửi duyệt' },
  DUYET: { text: 'Duyệt', color: 'green' },
  HUY: { text: 'Hủy' },
  KET_THUC: { text: 'Kết thúc điều trị', color: 'green' },
  TRA_LAI_PHIEU: { text: 'Trả lại phiếu', color: 'red' },
};

export const toOptions = (map: Record<string, Label>) =>
  Object.entries(map).map(([value, { text }]) => ({ value, label: text }));

/** Bộ lọc ngay trên tiêu đề cột của bảng. */
export const locCot = <T>(map: Record<string, Label>, field: keyof T) => ({
  filters: Object.entries(map).map(([value, { text }]) => ({ value, text })),
  onFilter: (value: unknown, row: T) => row[field] === value,
});

export const TRANG_THAI_BENH_AN: Record<TrangThaiBenhAn, Label> = {
  DANG_DIEU_TRI: { text: 'Đang điều trị', color: 'gold' },
  DA_RA_VIEN: { text: 'Đã ra viện', color: 'green' },
  DA_CHUYEN_TUYEN: { text: 'Đã chuyển tuyến', color: 'purple' },
};

export const TRANG_THAI_GIAY: Record<TrangThaiGiay, Label> = {
  CHO_DUYET: { text: 'Chờ duyệt', color: 'orange' },
  DA_DUYET: { text: 'Đã duyệt', color: 'blue' },
  DA_CHUYEN: { text: 'Đã chuyển đi', color: 'purple' },
  HOAN_THANH: { text: 'Có kết quả', color: 'green' },
  HUY: { text: 'Đã hủy' },
};
