import { Form, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import type { LuotKham } from '../../types/schema';

interface Vals {
  idHv: number;
  lyDoVaoVien: string;
  nhomBenh?: string;
  chanDoanVaoVien?: string;
}

/** Lập bệnh án nội trú; có luotKham thì lấy sẵn học viên, nhóm bệnh, chẩn đoán. */
export function CreateBenhAn({ luotKham }: { luotKham?: LuotKham }) {
  const mut = useApiAction<Vals>({
    method: 'POST',
    path: () => '/benh-an',
    body: (v) => ({ ...v, idLk: luotKham?.ID_LK }),
    invalidate: ['benh-an', 'ca-dieu-tri'],
    successText: 'Đã lập bệnh án',
  });
  return (
    <FormModal<Vals>
      title={luotKham ? `Nhập viện: ${luotKham.HoTen}` : 'Lập bệnh án'}
      buttonLabel={luotKham ? 'Lập bệnh án' : 'Bệnh án mới'}
      buttonType={luotKham ? 'default' : 'primary'}
      buttonIcon={<PlusOutlined />}
      width={640}
      initialValues={{
        idHv: luotKham?.ID_HV,
        nhomBenh: luotKham?.NhomBenh ?? undefined,
        chanDoanVaoVien: luotKham?.ChanDoan ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]} hidden={!!luotKham}>
        <HocVienSelect />
      </Form.Item>
      <Form.Item
        name="lyDoVaoVien"
        label="Lý do vào viện"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="nhomBenh" label="Nhóm bệnh chính">
        <Input maxLength={150} placeholder="Ví dụ: Hô hấp" />
      </Form.Item>
      <Form.Item name="chanDoanVaoVien" label="Chẩn đoán vào viện">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}
