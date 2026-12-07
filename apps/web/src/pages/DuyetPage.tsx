import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { PhieuKham } from '../types/schema';

const columns: ColumnsType<PhieuKham> = [
  { title: 'Mã phiếu', dataIndex: 'ID_PK' },
  { title: 'Mã HV', dataIndex: 'ID_HV' },
  { title: 'Mã đợt', dataIndex: 'ID_DK' },
  { title: 'Ngày khám', dataIndex: 'NgayKham' },
  { title: 'Loại sức khỏe (1–6)', dataIndex: 'LoaiSucKhoe' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
];

export function DuyetPage() {
  return (
    <QueryTable<PhieuKham>
      title="Phiếu khám chờ duyệt"
      queryKey="cho-duyet"
      path="/phieu-kham/cho-duyet"
      columns={columns}
      rowKey="ID_PK"
    />
  );
}
