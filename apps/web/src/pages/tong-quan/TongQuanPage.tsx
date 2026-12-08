import dayjs from 'dayjs';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../auth/useAuth';
import type { Role } from '../../types/schema';
import { BacSiTongQuan } from './BacSiTongQuan';
import { ChuNhiemTongQuan } from './ChuNhiemTongQuan';
import { QuanTriTongQuan } from './QuanTriTongQuan';
import { QuanYTongQuan } from './QuanYTongQuan';
import { VanThuTongQuan } from './VanThuTongQuan';

const THEO_VAI_TRO: Record<Role, () => React.ReactNode> = {
  VAN_THU: VanThuTongQuan,
  BAC_SI: BacSiTongQuan,
  CHU_NHIEM: ChuNhiemTongQuan,
  QUAN_TRI: QuanTriTongQuan,
  QUAN_Y_TD: QuanYTongQuan,
};

/** Trang đầu tiên: tình hình công việc của vai trò đang đăng nhập, chỉ để xem. */
export function TongQuanPage() {
  const { user } = useAuth();
  if (!user) return null;
  const NoiDung = THEO_VAI_TRO[user.vaiTro];
  const homNay = dayjs().format('dddd, DD/MM/YYYY');
  return (
    <>
      <PageHeader
        title={`Xin chào, ${user.hoTen}`}
        subtitle={homNay.charAt(0).toUpperCase() + homNay.slice(1)}
      />
      <NoiDung />
    </>
  );
}
