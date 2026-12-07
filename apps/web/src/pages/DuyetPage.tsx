import { Form, Input, Segmented } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useQuery } from '@tanstack/react-query';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction } from '../api/mutate';
import { api } from '../api/client';
import { StatusTag } from '../components/StatusTag';
import { formatDate } from '../format';
import { useList } from '../hooks/useList';
import { TRANG_THAI_PHIEU } from '../labels';
import type { DotKham, PhieuKham, VTdHocVien } from '../types/schema';

interface DuyetVals {
  loaiSucKhoe: number;
  ketLuan?: string;
}

const LOAI = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `Loại ${n}` }));

// Chủ nhiệm duyệt phiếu chờ duyệt: chọn loại sức khỏe 1–6 (M03)
function Duyet({ phieu }: { phieu: PhieuKham }) {
  const mut = useApiAction<DuyetVals>({
    method: 'POST',
    path: () => `/phieu-kham/${phieu.ID_PK}/duyet`,
    invalidate: ['cho-duyet', 'bc-loai'],
    successText: 'Đã duyệt phiếu khám',
  });
  return (
    <FormModal<DuyetVals>
      title={`Duyệt phiếu ${phieu.ID_PK}`}
      buttonLabel="Duyệt"
      buttonType="link"
      width={560}
      // Điền sẵn loại bác sĩ đề xuất
      initialValues={{ loaiSucKhoe: phieu.LoaiSucKhoe ?? undefined }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="loaiSucKhoe" label="Loại sức khỏe" rules={[{ required: true }]}>
        <Segmented block options={LOAI} />
      </Form.Item>
      <Form.Item name="ketLuan" label="Kết luận (để trống thì giữ kết luận của bác sĩ)">
        <Input.TextArea rows={3} maxLength={500} showCount />
      </Form.Item>
    </FormModal>
  );
}

function TenHocVien({ idHv }: { idHv: number }) {
  const q = useQuery({
    queryKey: ['hoc-vien', idHv],
    queryFn: () => api<VTdHocVien>(`/hoc-vien/${idHv}`),
  });
  return q.data?.HoTen ?? idHv;
}

export function DuyetPage() {
  const dotKham = useList<DotKham>('dot-kham', '/dot-kham');
  const columns: ColumnsType<PhieuKham> = [
    { title: 'Mã phiếu', dataIndex: 'ID_PK' },
    { title: 'Học viên', dataIndex: 'ID_HV', render: (v) => <TenHocVien idHv={v} /> },
    {
      title: 'Đợt khám',
      dataIndex: 'ID_DK',
      render: (v) => dotKham.data?.find((d) => d.ID_DK === v)?.TenDot ?? v,
    },
    { title: 'Ngày khám', dataIndex: 'NgayKham', render: formatDate },
    { title: 'Loại đề xuất', dataIndex: 'LoaiSucKhoe', render: (v) => (v ? `Loại ${v}` : '') },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v) => <StatusTag map={TRANG_THAI_PHIEU} value={v} />,
    },
    { title: 'Thao tác', render: (_, r) => <Duyet phieu={r} /> },
  ];
  return (
    <QueryTable<PhieuKham>
      title="Phiếu khám chờ duyệt"
      queryKey="cho-duyet"
      path="/phieu-kham/cho-duyet"
      columns={columns}
      rowKey="ID_PK"
      emptyText="Không có phiếu nào đang chờ duyệt"
    />
  );
}
