import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import type { VTdYeuCau } from '../types/schema';

const columns: ColumnsType<VTdYeuCau> = [
  { title: 'Mã YC', dataIndex: 'ID_YC' },
  { title: 'Học viên', dataIndex: 'HoTen' },
  { title: 'Ngày lập', dataIndex: 'NgayTao' },
  { title: 'Mức độ', dataIndex: 'MucDo' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Lý do trả lại', dataIndex: 'LyDoTraLai' },
  { title: 'Lý do hủy', dataIndex: 'LyDoHuy' },
];

// Dùng cho quân y tiểu đoàn (v_TD_YeuCau) và bác sĩ (hàng đợi)
export function YeuCauPage({ title = 'Yêu cầu khám' }: { title?: string }) {
  return (
    <QueryTable<VTdYeuCau>
      title={title}
      queryKey="yeu-cau"
      path="/yeu-cau"
      columns={columns}
      rowKey="ID_YC"
    />
  );
}
