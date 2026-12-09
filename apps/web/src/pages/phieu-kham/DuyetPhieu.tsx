import { Form, Input, Radio } from 'antd';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import type { PhieuKham } from '../../types/schema';
import { LOAI_SUC_KHOE } from './loaiSucKhoe';

interface DuyetVals {
  loaiSucKhoe: number;
  ketLuan?: string;
}

// Chủ nhiệm duyệt phiếu chờ duyệt: chọn loại sức khỏe 1–6 (M03)
export function DuyetPhieu(props: { phieu: PhieuKham; buttonType?: 'primary' | 'link' }) {
  const { phieu } = props;
  const mut = useApiAction<DuyetVals>({
    method: 'POST',
    path: () => `/phieu-kham/${phieu.ID_PK}/duyet`,
    invalidate: ['cho-duyet', 'phieu-kham', 'bc-loai'],
    successText: 'Đã duyệt phiếu khám',
  });
  return (
    <FormModal<DuyetVals>
      title={`Duyệt phiếu ${phieu.ID_PK}`}
      buttonLabel="Duyệt"
      buttonType={props.buttonType ?? 'link'}
      width={560}
      // Điền sẵn loại bác sĩ đề xuất
      initialValues={{ loaiSucKhoe: phieu.LoaiSucKhoe ?? undefined }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="loaiSucKhoe" label="Loại sức khỏe" rules={[{ required: true }]}>
        <Radio.Group block optionType="button" buttonStyle="solid" options={LOAI_SUC_KHOE} />
      </Form.Item>
      <Form.Item name="ketLuan" label="Kết luận (để trống thì giữ kết luận của bác sĩ)">
        <Input.TextArea rows={3} maxLength={500} showCount />
      </Form.Item>
    </FormModal>
  );
}
