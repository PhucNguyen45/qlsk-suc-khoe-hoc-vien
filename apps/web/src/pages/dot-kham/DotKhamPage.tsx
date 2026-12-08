import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDate } from '../../format';
import { LOAI_DOT, TRANG_THAI_DOT, locCot } from '../../labels';
import type { DotKham } from '../../types/schema';
import { coTheGuiLich } from './coTheGuiLich';
import { CreateDotKham } from './CreateDotKham';
import { GuiLich } from './GuiLich';

const columns: ColumnsType<DotKham> = [
  { title: 'Mã đợt', dataIndex: 'ID_DK' },
  { title: 'Tên đợt', dataIndex: 'TenDot' },
  {
    title: 'Loại',
    dataIndex: 'LoaiDot',
    render: (v) => <StatusTag map={LOAI_DOT} value={v} />,
    ...locCot<DotKham>(LOAI_DOT, 'LoaiDot'),
  },
  { title: 'Từ ngày', dataIndex: 'NgayBatDau', render: formatDate },
  { title: 'Đến ngày', dataIndex: 'NgayKetThuc', render: formatDate },
  { title: 'Hạn xác nhận', dataIndex: 'ThoiHanXacNhan', render: formatDate },
  {
    title: 'Trạng thái',
    dataIndex: 'TrangThai',
    render: (v) => <StatusTag map={TRANG_THAI_DOT} value={v} />,
    ...locCot<DotKham>(TRANG_THAI_DOT, 'TrangThai'),
  },
  {
    title: 'Thao tác',
    render: (_, r) =>
      coTheGuiLich(r.TrangThai) ? <GuiLich idDk={r.ID_DK} tenDot={r.TenDot} /> : '—',
  },
];

export function DotKhamPage() {
  return (
    <QueryTable<DotKham>
      title="Đợt khám"
      subtitle="Lập đợt khám rồi gửi lịch cho từng tiểu đoàn"
      queryKey="dot-kham"
      path="/dot-kham"
      columns={columns}
      rowKey="ID_DK"
      toolbar={<CreateDotKham />}
    />
  );
}
