import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router-dom';
import { QueryTable } from '../components/QueryTable';
import { formatDate } from '../format';
import type { PhieuKhamRow } from '../types/schema';
import { DuyetPhieu } from './phieu-kham/DuyetPhieu';

const columns: ColumnsType<PhieuKhamRow> = [
  { title: 'Mã phiếu', dataIndex: 'ID_PK' },
  {
    title: 'Học viên',
    dataIndex: 'HoTen',
    render: (hoTen, r) => <Link to={`/phieu-kham/${r.ID_PK}`}>{hoTen}</Link>,
  },
  { title: 'Đợt khám', dataIndex: 'TenDot' },
  { title: 'Ngày khám', dataIndex: 'NgayKham', render: formatDate },
  { title: 'Loại đề xuất', dataIndex: 'LoaiSucKhoe', render: (v) => (v ? `Loại ${v}` : '—') },
  { title: 'Thao tác', render: (_, r) => <DuyetPhieu phieu={r} /> },
];

export function DuyetPage() {
  return (
    <QueryTable<PhieuKhamRow>
      title="Phiếu khám chờ duyệt"
      subtitle="Bấm vào tên học viên để xem kết quả khám trước khi duyệt"
      queryKey="phieu-kham"
      path="/phieu-kham"
      paged
      params={{ trangThai: 'CHO_DUYET' }}
      columns={columns}
      rowKey="ID_PK"
      emptyText="Không có phiếu nào đang chờ duyệt"
    />
  );
}
