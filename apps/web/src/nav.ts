import type { Role } from './types/schema';

export interface NavItem {
  path: string;
  label: string;
  roles: Role[];
}

// Menu theo vai trò, lấy từ mục 7.2 của design doc. Chỉ để ẩn/hiện, không phải lớp bảo mật.
export const NAV: NavItem[] = [
  { path: '/dot-kham', label: 'Đợt khám', roles: ['VAN_THU'] },
  { path: '/lich', label: 'Lịch khám', roles: ['QUAN_Y_TD'] },
  { path: '/hoc-vien', label: 'Học viên', roles: ['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD'] },
  { path: '/yeu-cau', label: 'Yêu cầu khám', roles: ['QUAN_Y_TD'] },
  { path: '/hang-doi', label: 'Hàng đợi', roles: ['BAC_SI'] },
  { path: '/duyet', label: 'Duyệt phiếu', roles: ['CHU_NHIEM'] },
  { path: '/bao-cao', label: 'Báo cáo', roles: ['VAN_THU', 'CHU_NHIEM'] },
  { path: '/tai-khoan', label: 'Tài khoản', roles: ['QUAN_TRI'] },
  { path: '/nhat-ky', label: 'Nhật ký', roles: ['QUAN_TRI'] },
];
