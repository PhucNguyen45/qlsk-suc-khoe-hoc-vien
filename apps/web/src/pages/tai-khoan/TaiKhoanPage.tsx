import { Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '../../auth/useAuth';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { useDonVi } from '../../hooks/useDonVi';
import { TRANG_THAI_TAI_KHOAN, locCot } from '../../labels';
import { ROLE_INFO } from '../../roles';
import type { NguoiDung, Role } from '../../types/schema';
import { CreateTaiKhoan } from './CreateTaiKhoan';
import { KhoaMo } from './KhoaMo';

const LOC_VAI_TRO = Object.fromEntries(
  Object.entries(ROLE_INFO).map(([k, v]) => [k, { text: v.label }]),
);

export function TaiKhoanPage() {
  const { user } = useAuth();
  const { tenDonVi } = useDonVi();
  const columns: ColumnsType<NguoiDung> = [
    { title: 'Mã', dataIndex: 'ID_ND' },
    { title: 'Tên đăng nhập', dataIndex: 'TenDangNhap' },
    { title: 'Họ tên', dataIndex: 'HoTen' },
    {
      title: 'Vai trò',
      dataIndex: 'VaiTro',
      render: (v: Role) => <Tag color={ROLE_INFO[v].color}>{ROLE_INFO[v].label}</Tag>,
      ...locCot<NguoiDung>(LOC_VAI_TRO, 'VaiTro'),
    },
    { title: 'Tiểu đoàn', dataIndex: 'ID_TD', render: tenDonVi },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v) => <StatusTag map={TRANG_THAI_TAI_KHOAN} value={v} />,
      ...locCot<NguoiDung>(TRANG_THAI_TAI_KHOAN, 'TrangThai'),
    },
    { title: 'Số lần sai', dataIndex: 'SoLanDangNhapSai' },
    {
      title: 'Thao tác',
      // Không cho tự khóa mình trên giao diện: khóa quản trị duy nhất là mất đường vào
      render: (_, r) =>
        r.ID_ND === user?.idNd ? (
          <Typography.Text type="secondary">Tài khoản của bạn</Typography.Text>
        ) : (
          <KhoaMo idNd={r.ID_ND} trangThai={r.TrangThai} />
        ),
    },
  ];
  return (
    <QueryTable<NguoiDung>
      title="Tài khoản"
      queryKey="tai-khoan"
      path="/tai-khoan"
      columns={columns}
      rowKey="ID_ND"
      toolbar={<CreateTaiKhoan />}
    />
  );
}
