import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { RequireRole } from './auth/RequireRole';
import { useAuth } from './auth/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { DotKhamPage } from './pages/DotKhamPage';
import { LichPage } from './pages/LichPage';
import { HocVienPage } from './pages/HocVienPage';
import { YeuCauPage } from './pages/YeuCauPage';
import { DuyetPage } from './pages/DuyetPage';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { TaiKhoanPage } from './pages/TaiKhoanPage';
import { NhatKyPage } from './pages/NhatKyPage';
import type { Role } from './types/schema';

// Trang đầu tiên theo vai trò sau đăng nhập
const HOME: Record<Role, string> = {
  VAN_THU: '/dot-kham',
  QUAN_Y_TD: '/lich',
  BAC_SI: '/hang-doi',
  CHU_NHIEM: '/duyet',
  QUAN_TRI: '/tai-khoan',
};

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME[user.vaiTro]} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="dot-kham" element={<RequireRole roles={['VAN_THU']}><DotKhamPage /></RequireRole>} />
          <Route path="lich" element={<RequireRole roles={['QUAN_Y_TD']}><LichPage /></RequireRole>} />
          <Route path="hoc-vien" element={<RequireRole roles={['VAN_THU', 'BAC_SI', 'CHU_NHIEM', 'QUAN_Y_TD']}><HocVienPage /></RequireRole>} />
          <Route path="yeu-cau" element={<RequireRole roles={['QUAN_Y_TD']}><YeuCauPage title="Yêu cầu khám của tiểu đoàn" /></RequireRole>} />
          <Route path="hang-doi" element={<RequireRole roles={['BAC_SI']}><YeuCauPage title="Hàng đợi yêu cầu khám" /></RequireRole>} />
          <Route path="duyet" element={<RequireRole roles={['CHU_NHIEM']}><DuyetPage /></RequireRole>} />
          <Route path="bao-cao" element={<RequireRole roles={['VAN_THU', 'CHU_NHIEM']}><BaoCaoPage /></RequireRole>} />
          <Route path="tai-khoan" element={<RequireRole roles={['QUAN_TRI']}><TaiKhoanPage /></RequireRole>} />
          <Route path="nhat-ky" element={<RequireRole roles={['QUAN_TRI']}><NhatKyPage /></RequireRole>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
