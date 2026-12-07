import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { NhatKy } from '../types/schema';

const columns: ColumnsType<NhatKy> = [
  { title: 'Thời điểm', dataIndex: 'ThoiDiem' },
  { title: 'Người dùng', dataIndex: 'TenDangNhap' },
  { title: 'Hành động', dataIndex: 'HanhDong' },
  { title: 'Bảng', dataIndex: 'BangDuLieu' },
  { title: 'Khóa', dataIndex: 'KhoaDuLieu' },
  { title: 'Lý do', dataIndex: 'LyDo' },
];

export function NhatKyPage() {
  return (
    <QueryTable<NhatKy>
      title="Nhật ký hệ thống"
      queryKey="nhat-ky"
      path="/nhat-ky"
      columns={columns}
      rowKey="ID_NK"
    />
  );
}
