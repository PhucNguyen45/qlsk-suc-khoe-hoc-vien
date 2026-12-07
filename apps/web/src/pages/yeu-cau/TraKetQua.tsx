import { Checkbox, Form, Input } from 'antd';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';

interface KetQuaVals {
  ketLuanChung: string;
  loiDan?: string;
  canTheoDoi: boolean;
  canChuyenTuyen: boolean;
}

/** Bác sĩ trả kết quả tóm tắt cho tiểu đoàn; yêu cầu chuyển sang "đã có kết quả". */
export function TraKetQua({ idYc }: { idYc: number }) {
  const mut = useApiAction<KetQuaVals>({
    method: 'POST',
    path: () => `/yeu-cau/${idYc}/ket-qua`,
    invalidate: ['yeu-cau'],
    successText: 'Đã trả kết quả tóm tắt',
  });
  return (
    <FormModal<KetQuaVals>
      title={`Trả kết quả yêu cầu ${idYc}`}
      buttonLabel="Trả kết quả"
      buttonType="link"
      initialValues={{ canTheoDoi: false, canChuyenTuyen: false }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item
        name="ketLuanChung"
        label="Kết luận chung"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={3} maxLength={500} />
      </Form.Item>
      <Form.Item name="loiDan" label="Lời dặn">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="canTheoDoi" valuePropName="checked" noStyle>
        <Checkbox>Cần theo dõi</Checkbox>
      </Form.Item>
      <Form.Item name="canChuyenTuyen" valuePropName="checked" noStyle>
        <Checkbox>Cần chuyển tuyến</Checkbox>
      </Form.Item>
    </FormModal>
  );
}
