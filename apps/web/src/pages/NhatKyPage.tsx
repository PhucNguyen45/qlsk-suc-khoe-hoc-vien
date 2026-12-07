import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { StatusTag } from '../components/StatusTag';
import { formatDateTime } from '../format';
import { HANH_DONG } from '../labels';
import type { NhatKy } from '../types/schema';

const columns: ColumnsType<NhatKy> = [
  { title: 'Thời điểm', dataIndex: 'ThoiDiem', render: formatDateTime },
  { title: 'Người dùng', dataIndex: 'TenDangNhap' },
  {
    title: 'Hành động',
    dataIndex: 'HanhDong',
    render: (v) => <StatusTag map={HANH_DONG} value={v} />,
  },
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
      paged
      columns={columns}
      rowKey="ID_NK"
    />
  );
}
