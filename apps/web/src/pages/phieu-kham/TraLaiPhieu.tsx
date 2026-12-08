import { Form, Input } from 'antd';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import type { PhieuKham } from '../../types/schema';

/** Chủ nhiệm trả phiếu chờ duyệt về cho bác sĩ, bắt buộc có lý do (M03). */
export function TraLaiPhieu({ phieu }: { phieu: PhieuKham }) {
  const mut = useApiAction<{ lyDo: string }>({
    method: 'POST',
    path: () => `/phieu-kham/${phieu.ID_PK}/tra-lai`,
    invalidate: ['cho-duyet', 'phieu-kham'],
    successText: 'Đã trả lại phiếu',
  });
  return (
    <FormModal<{ lyDo: string }>
      title={`Trả lại phiếu ${phieu.ID_PK}`}
      buttonLabel="Trả lại"
      buttonType="default"
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="lyDo" label="Lý do" rules={[{ required: true, whitespace: true }]}>
        <Input.TextArea rows={3} maxLength={500} showCount />
      </Form.Item>
    </FormModal>
  );
}
