import type { ReactNode } from 'react';
import {
  AuditOutlined,
  BarChartOutlined,
  CalendarOutlined,
  DashboardOutlined,
  HistoryOutlined,
  InboxOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { DotKhamPage } from './pages/dot-kham/DotKhamPage';
import { LichPage } from './pages/LichPage';
import { HocVienPage } from './pages/hoc-vien/HocVienPage';
import { YeuCauPage } from './pages/yeu-cau/YeuCauPage';
import { DuyetPage } from './pages/DuyetPage';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { TaiKhoanPage } from './pages/tai-khoan/TaiKhoanPage';
import { NhatKyPage } from './pages/NhatKyPage';
import { TongQuanPage } from './pages/tong-quan/TongQuanPage';
import { HOME } from './roles';
import type { Role } from './types/schema';

export interface AppRoute {
  path: string;
  label: string;
  icon: ReactNode;
  roles: Role[];
  element: ReactNode;
}

// Một danh sách dùng cho cả menu và route (mục 7.2 của design doc).
// Chỉ để ẩn/hiện giao diện, không phải lớp bảo mật.
export const ROUTES: AppRoute[] = [
  {
    path: HOME,
    label: 'Tổng quan',
    icon: <DashboardOutlined />,
    roles: ['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_TRI', 'QUAN_Y_TD'],
    element: <TongQuanPage />,
  },
  {
    path: '/dot-kham',
    label: 'Đợt khám',
    icon: <CalendarOutlined />,
    roles: ['VAN_THU'],
    element: <DotKhamPage />,
  },
  {
    path: '/lich',
    label: 'Lịch khám',
    icon: <CalendarOutlined />,
    roles: ['QUAN_Y_TD'],
    element: <LichPage />,
  },
  {
    path: '/yeu-cau',
    label: 'Yêu cầu khám',
    icon: <SolutionOutlined />,
    roles: ['QUAN_Y_TD'],
    element: <YeuCauPage title="Yêu cầu khám của tiểu đoàn" />,
  },
  {
    path: '/hang-doi',
    label: 'Hàng đợi',
    icon: <InboxOutlined />,
    roles: ['BAC_SI'],
    element: <YeuCauPage title="Hàng đợi yêu cầu khám" />,
  },
  {
    path: '/duyet',
    label: 'Duyệt phiếu',
    icon: <AuditOutlined />,
    roles: ['CHU_NHIEM'],
    element: <DuyetPage />,
  },
  {
    path: '/hoc-vien',
    label: 'Học viên',
    icon: <TeamOutlined />,
    roles: ['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD'],
    element: <HocVienPage />,
  },
  {
    path: '/bao-cao',
    label: 'Báo cáo',
    icon: <BarChartOutlined />,
    roles: ['VAN_THU', 'CHU_NHIEM'],
    element: <BaoCaoPage />,
  },
  {
    path: '/tai-khoan',
    label: 'Tài khoản',
    icon: <UserOutlined />,
    roles: ['QUAN_TRI'],
    element: <TaiKhoanPage />,
  },
  {
    path: '/nhat-ky',
    label: 'Nhật ký',
    icon: <HistoryOutlined />,
    roles: ['QUAN_TRI'],
    element: <NhatKyPage />,
  },
];
