import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { DotKham } from '../types/schema';

const columns: ColumnsType<DotKham> = [
  { title: 'Mã đợt', dataIndex: 'ID_DK' },
  { title: 'Tên đợt', dataIndex: 'TenDot' },
  { title: 'Loại', dataIndex: 'LoaiDot' },
  { title: 'Từ ngày', dataIndex: 'NgayBatDau' },
  { title: 'Đến ngày', dataIndex: 'NgayKetThuc' },
  { title: 'Hạn xác nhận', dataIndex: 'ThoiHanXacNhan' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
];

export function DotKhamPage() {
  return (
    <QueryTable<DotKham>
      title="Đợt khám"
      queryKey="dot-kham"
      path="/dot-kham"
      columns={columns}
      rowKey="ID_DK"
    />
  );
}
