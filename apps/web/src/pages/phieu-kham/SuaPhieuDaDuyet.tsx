import { Alert, Form, Input, Radio } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import type { PhieuKhamChiTiet } from '../../types/schema';
import { LOAI_SUC_KHOE } from './loaiSucKhoe';

interface SuaVals {
  lyDo: string;
  loaiSucKhoe?: number;
  ketLuan?: string;
}

/** Phiếu đã duyệt bị khóa: sửa phải có lý do, CSDL ghi lại vào nhật ký. */
export function SuaPhieuDaDuyet({ phieu }: { phieu: PhieuKhamChiTiet }) {
  const mut = useApiAction<SuaVals>({
    method: 'PATCH',
    path: () => `/phieu-kham/${phieu.ID_PK}`,
    invalidate: ['phieu-kham', 'bc-loai', 'nhat-ky'],
    successText: 'Đã sửa phiếu và ghi nhật ký',
  });
  return (
    <FormModal<SuaVals>
      title={`Sửa phiếu đã duyệt ${phieu.ID_PK}`}
      buttonLabel="Sửa phiếu đã duyệt"
      buttonType="default"
      buttonIcon={<EditOutlined />}
      width={560}
      initialValues={{
        loaiSucKhoe: phieu.LoaiSucKhoe ?? undefined,
        ketLuan: phieu.KetLuan ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Alert
        type="warning"
        showIcon
        title="Phiếu đã được duyệt. Lần sửa này cùng lý do sẽ được ghi vào nhật ký."
        style={{ marginBottom: 16 }}
      />
      <Form.Item name="lyDo" label="Lý do sửa" rules={[{ required: true, whitespace: true }]}>
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="loaiSucKhoe" label="Loại sức khỏe">
        <Radio.Group block optionType="button" buttonStyle="solid" options={LOAI_SUC_KHOE} />
      </Form.Item>
      <Form.Item name="ketLuan" label="Kết luận">
        <Input.TextArea rows={3} maxLength={500} showCount />
      </Form.Item>
    </FormModal>
  );
}
