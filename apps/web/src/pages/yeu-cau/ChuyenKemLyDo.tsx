import { Form, Input } from 'antd';
import { FormModal } from '../../components/FormModal';
import { useDoiTrangThai } from './useDoiTrangThai';

/** Trả lại hoặc hủy yêu cầu: backend bắt buộc có lý do. */
export function ChuyenKemLyDo(props: {
  idYc: number;
  trangThaiMoi: 'TRA_LAI' | 'DA_HUY';
  label: string;
}) {
  const mut = useDoiTrangThai();
  return (
    <FormModal<{ lyDo: string }>
      title={`${props.label} yêu cầu ${props.idYc}`}
      buttonLabel={props.label}
      buttonType="link"
      onSubmit={({ lyDo }) =>
        mut.mutateAsync({ idYc: props.idYc, trangThaiMoi: props.trangThaiMoi, lyDo })
      }
    >
      <Form.Item name="lyDo" label="Lý do" rules={[{ required: true, whitespace: true }]}>
        <Input.TextArea rows={3} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}
