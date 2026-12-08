import { Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { QueryTable } from '../components/QueryTable';
import { StatusTag } from '../components/StatusTag';
import { formatDate, formatDateTime } from '../format';
import { LOAI_DOT, XAC_NHAN_LICH, locCot } from '../labels';
import type { VTdLichDotKham } from '../types/schema';
import { XacNhanLich } from './XacNhanLich';

const columns: ColumnsType<VTdLichDotKham> = [
  { title: 'Đợt khám', dataIndex: 'TenDot' },
  { title: 'Loại', dataIndex: 'LoaiDot', render: (v) => <StatusTag map={LOAI_DOT} value={v} /> },
  { title: 'Thời gian khám', dataIndex: 'NgayGioKham', render: formatDateTime },
  {
    title: 'Xác nhận',
    dataIndex: 'TrangThaiXacNhan',
    render: (v) => <StatusTag map={XAC_NHAN_LICH} value={v} />,
    ...locCot<VTdLichDotKham>(XAC_NHAN_LICH, 'TrangThaiXacNhan'),
  },
  {
    title: 'Hạn xác nhận',
    dataIndex: 'ThoiHanXacNhan',
    render: (v: string | null, r) => (
      <>
        {formatDate(v)}{' '}
        {r.TrangThaiXacNhan === 'CHO_XAC_NHAN' &&
          v &&
          v.slice(0, 10) < dayjs().format('YYYY-MM-DD') && <Tag color="red">Quá hạn</Tag>}
      </>
    ),
  },
  {
    title: 'Thao tác',
    render: (_, r) =>
      r.TrangThaiXacNhan === 'CHO_XAC_NHAN' ? <XacNhanLich idLich={r.ID_LICH} /> : null,
  },
];

export function LichPage() {
  return (
    <QueryTable<VTdLichDotKham>
      title="Lịch khám đợt của tiểu đoàn"
      queryKey="lich"
      path="/lich/cua-toi"
      columns={columns}
      rowKey="ID_LICH"
      emptyText="Chưa có lịch khám nào được gửi"
    />
  );
}
