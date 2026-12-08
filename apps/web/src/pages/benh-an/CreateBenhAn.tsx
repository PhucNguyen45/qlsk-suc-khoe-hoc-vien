import { Form, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { NhomBenhSelect } from '../../components/selects/NhomBenhSelect';
import type { LuotKham } from '../../types/schema';

interface Vals {
  lyDoVaoVien: string;
  nhomBenh?: string;
  chanDoanVaoVien?: string;
}

/** Nhập viện từ một lượt khám: lấy sẵn triệu chứng, nhóm bệnh, chẩn đoán. */
export function CreateBenhAn({ luotKham }: { luotKham: LuotKham }) {
  const mut = useApiAction<Vals>({
    method: 'POST',
    path: () => '/benh-an',
    body: (v) => ({ ...v, idHv: luotKham.ID_HV, idLk: luotKham.ID_LK }),
    invalidate: ['benh-an', 'ca-dieu-tri', 'luot-kham'],
    successText: 'Đã lập bệnh án',
  });
  return (
    <FormModal<Vals>
      title={`Nhập viện: ${luotKham.HoTen}`}
      buttonLabel="Lập bệnh án"
      buttonIcon={<PlusOutlined />}
      width={640}
      initialValues={{
        lyDoVaoVien: luotKham.TrieuChung ?? undefined,
        nhomBenh: luotKham.NhomBenh ?? undefined,
        chanDoanVaoVien: luotKham.ChanDoan ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item
        name="lyDoVaoVien"
        label="Lý do vào viện"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="nhomBenh" label="Nhóm bệnh chính">
        <NhomBenhSelect />
      </Form.Item>
      <Form.Item name="chanDoanVaoVien" label="Chẩn đoán vào viện">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}
