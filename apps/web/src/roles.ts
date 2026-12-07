import type { Role } from './types/schema';

// Tên và màu hiển thị của từng vai trò
export const ROLE_INFO: Record<Role, { label: string; color: string }> = {
  VAN_THU: { label: 'Văn thư', color: 'blue' },
  BAC_SI: { label: 'Bác sĩ', color: 'cyan' },
  CHU_NHIEM: { label: 'Chủ nhiệm', color: 'purple' },
  QUAN_TRI: { label: 'Quản trị', color: 'magenta' },
  QUAN_Y_TD: { label: 'Quân y tiểu đoàn', color: 'green' },
};

/** Trang đầu tiên sau đăng nhập. */
export const HOME = '/tong-quan';
