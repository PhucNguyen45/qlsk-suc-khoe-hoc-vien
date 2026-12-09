import type { ReactNode } from 'react';
import {
  AlertOutlined,
  ProfileOutlined,
  SendOutlined,
  BarChartOutlined,
  CalendarOutlined,
  DashboardOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  MedicineBoxOutlined,
  PrinterOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { DotKhamPage } from './pages/dot-kham/DotKhamPage';
import { LichPage } from './pages/LichPage';
import { KhamBenhPage } from './pages/kham-benh/KhamBenhPage';
import { HocVienPage } from './pages/hoc-vien/HocVienPage';
import { YeuCauPage } from './pages/yeu-cau/YeuCauPage';
import { LuotKhamPage } from './pages/luot-kham/LuotKhamPage';
import { PhieuChiTietPage } from './pages/phieu-kham/PhieuChiTietPage';
import { PhieuKhamPage } from './pages/phieu-kham/PhieuKhamPage';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { TaiKhoanPage } from './pages/tai-khoan/TaiKhoanPage';
import { NhatKyPage } from './pages/NhatKyPage';
import { DonViPage } from './pages/don-vi/DonViPage';
import { BenhAnPage } from './pages/benh-an/BenhAnPage';
import { CanhBaoPage } from './pages/CanhBaoPage';
import { ChuyenTuyenPage } from './pages/chuyen-tuyen/ChuyenTuyenPage';
import { TongQuanPage } from './pages/tong-quan/TongQuanPage';
import { HOME } from './roles';
import type { Role } from './types/schema';

export interface AppRoute {
  path: string;
  label: string;
  icon: ReactNode;
  roles: Role[];
  element: ReactNode;
  /** Tên và biểu tượng riêng trên menu cho một số vai trò. */
  rieng?: Partial<Record<Role, { label: string; icon?: ReactNode }>>;
  /** Có route nhưng không hiện trên menu. */
  hidden?: boolean;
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
    path: '/kham-benh',
    label: 'Khám bệnh',
    icon: <MedicineBoxOutlined />,
    roles: ['BAC_SI'],
    element: <KhamBenhPage />,
  },
  {
    path: '/dot-kham',
    label: 'Đợt khám',
    icon: <CalendarOutlined />,
    roles: ['VAN_THU', 'CHU_NHIEM'],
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
    path: '/luot-kham',
    label: 'Lượt khám',
    icon: <MedicineBoxOutlined />,
    roles: ['BAC_SI', 'CHU_NHIEM'],
    element: <LuotKhamPage />,
    rieng: {
      BAC_SI: { label: 'Sổ khám', icon: <SolutionOutlined /> },
      CHU_NHIEM: { label: 'Sổ khám', icon: <SolutionOutlined /> },
    },
  },
  {
    path: '/benh-an',
    label: 'Bệnh án',
    icon: <ProfileOutlined />,
    roles: ['BAC_SI', 'CHU_NHIEM'],
    element: <BenhAnPage />,
  },
  {
    path: '/chuyen-tuyen',
    label: 'Chuyển tuyến',
    icon: <SendOutlined />,
    roles: ['BAC_SI', 'CHU_NHIEM'],
    element: <ChuyenTuyenPage />,
  },
  {
    path: '/phieu-kham',
    label: 'Phiếu khám',
    icon: <FileDoneOutlined />,
    roles: ['BAC_SI', 'CHU_NHIEM', 'VAN_THU'],
    element: <PhieuKhamPage />,
    rieng: {
      BAC_SI: { label: 'Khám định kỳ' },
      VAN_THU: { label: 'In phiếu khám', icon: <PrinterOutlined /> },
    },
  },
  {
    path: '/phieu-kham/:id',
    label: 'Chi tiết phiếu khám',
    icon: null,
    hidden: true,
    roles: ['BAC_SI', 'CHU_NHIEM', 'VAN_THU'],
    element: <PhieuChiTietPage />,
  },
  {
    path: '/canh-bao',
    label: 'Cảnh báo',
    icon: <AlertOutlined />,
    roles: ['CHU_NHIEM', 'BAC_SI'],
    element: <CanhBaoPage />,
  },
  {
    path: '/hoc-vien',
    label: 'Học viên',
    icon: <TeamOutlined />,
    roles: ['VAN_THU', 'CHU_NHIEM', 'QUAN_Y_TD'],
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
    path: '/don-vi',
    label: 'Đơn vị',
    icon: <ApartmentOutlined />,
    roles: ['QUAN_TRI'],
    element: <DonViPage />,
  },
  {
    path: '/nhat-ky',
    label: 'Nhật ký',
    icon: <HistoryOutlined />,
    roles: ['QUAN_TRI'],
    element: <NhatKyPage />,
  },
];
