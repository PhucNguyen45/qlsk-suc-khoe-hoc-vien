import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { VTdHocVien } from '../types/schema';

const columns: ColumnsType<VTdHocVien> = [
  { title: 'Mã HV', dataIndex: 'ID_HV' },
  { title: 'Họ tên', dataIndex: 'HoTen' },
  { title: 'Mã đơn vị (lớp/đại đội)', dataIndex: 'ID_DV' },
  { title: 'Mã tiểu đoàn', dataIndex: 'ID_TD' },
];

export function HocVienPage() {
  return (
    <QueryTable<VTdHocVien>
      title="Học viên"
      queryKey="hoc-vien"
      path="/hoc-vien"
      columns={columns}
      rowKey="ID_HV"
    />
  );
}
