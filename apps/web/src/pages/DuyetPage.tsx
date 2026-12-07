import { Form, Input, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction } from '../api/mutate';
import type { PhieuKham } from '../types/schema';

interface DuyetVals { loaiSucKhoe: number; ketLuan?: string }

// Chủ nhiệm duyệt phiếu chờ duyệt: chọn loại sức khỏe 1–6 (M03)
function Duyet({ idPk }: { idPk: number }) {
  const mut = useApiAction<{ idPk: number } & DuyetVals>({
    method: 'POST',
    path: (v) => `/phieu-kham/${v.idPk}/duyet`,
    body: (v) => ({ loaiSucKhoe: v.loaiSucKhoe, ketLuan: v.ketLuan || undefined }),
    invalidate: ['cho-duyet'],
    successText: 'Đã duyệt phiếu khám',
  });
  return (
    <FormModal<DuyetVals> title={`Duyệt phiếu ${idPk}`} buttonLabel="Duyệt" buttonType="link" onSubmit={(v) => mut.mutateAsync({ idPk, ...v })}>
      <Form.Item name="loaiSucKhoe" label="Loại sức khỏe (1–6)" rules={[{ required: true }]}>
        <Select options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `Loại ${n}` }))} />
      </Form.Item>
      <Form.Item name="ketLuan" label="Kết luận"><Input.TextArea rows={2} maxLength={1000} /></Form.Item>
    </FormModal>
  );
}

const columns: ColumnsType<PhieuKham> = [
  { title: 'Mã phiếu', dataIndex: 'ID_PK' },
  { title: 'Mã HV', dataIndex: 'ID_HV' },
  { title: 'Mã đợt', dataIndex: 'ID_DK' },
  { title: 'Ngày khám', dataIndex: 'NgayKham' },
  { title: 'Loại sức khỏe (1–6)', dataIndex: 'LoaiSucKhoe' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Thao tác', render: (_, r) => <Duyet idPk={r.ID_PK} /> },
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
