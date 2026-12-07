import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { VTdLichDotKham } from '../types/schema';

const columns: ColumnsType<VTdLichDotKham> = [
  { title: 'Đợt khám', dataIndex: 'TenDot' },
  { title: 'Loại', dataIndex: 'LoaiDot' },
  { title: 'Thời gian khám', dataIndex: 'NgayGioKham' },
  { title: 'Xác nhận', dataIndex: 'TrangThaiXacNhan' },
  { title: 'Hạn xác nhận', dataIndex: 'ThoiHanXacNhan' },
];

export function LichPage() {
  return (
    <QueryTable<VTdLichDotKham>
      title="Lịch khám đợt của tiểu đoàn"
      queryKey="lich"
      path="/lich/cua-toi"
      columns={columns}
      rowKey="ID_LICH"
    />
  );
}
