import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { NguoiDung } from '../types/schema';

const columns: ColumnsType<NguoiDung> = [
  { title: 'Mã', dataIndex: 'ID_ND' },
  { title: 'Tên đăng nhập', dataIndex: 'TenDangNhap' },
  { title: 'Họ tên', dataIndex: 'HoTen' },
  { title: 'Vai trò', dataIndex: 'VaiTro' },
  { title: 'Tiểu đoàn', dataIndex: 'ID_TD' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Số lần sai', dataIndex: 'SoLanDangNhapSai' },
];

export function TaiKhoanPage() {
  return (
    <QueryTable<NguoiDung>
      title="Tài khoản"
      queryKey="tai-khoan"
      path="/tai-khoan"
      columns={columns}
      rowKey="ID_ND"
    />
  );
}
