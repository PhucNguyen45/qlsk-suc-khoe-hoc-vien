import { Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { useApiAction } from '../api/mutate';
import type { VTdLichDotKham } from '../types/schema';

function XacNhan({ idLich }: { idLich: number }) {
  const mut = useApiAction<number>({
    method: 'POST',
    path: (id) => `/lich/${id}/xac-nhan`,
    invalidate: ['lich'],
    successText: 'Đã xác nhận lịch khám',
  });
  return <Button type="link" loading={mut.isPending} onClick={() => mut.mutate(idLich)}>Xác nhận</Button>;
}

const columns: ColumnsType<VTdLichDotKham> = [
  { title: 'Đợt khám', dataIndex: 'TenDot' },
  { title: 'Loại', dataIndex: 'LoaiDot' },
  { title: 'Thời gian khám', dataIndex: 'NgayGioKham' },
  { title: 'Xác nhận', dataIndex: 'TrangThaiXacNhan' },
  { title: 'Hạn xác nhận', dataIndex: 'ThoiHanXacNhan' },
  {
    title: 'Thao tác',
    render: (_, r) => (r.TrangThaiXacNhan === 'CHO_XAC_NHAN' ? <XacNhan idLich={r.ID_LICH} /> : null),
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
    />
  );
}
