import { Form } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import type { MucDo } from '../../types/schema';
import { TruongYeuCau } from './TruongYeuCau';

interface CreateYeuCauVals {
  idHv: number;
  trieuChung: string;
  ngayBatDauTrieuChung?: string;
  mucDo?: MucDo;
  nhietDo?: number;
  mach?: number;
  huyetAp?: string;
  tienSuBoSung?: string;
}

// Quân y tiểu đoàn lập yêu cầu khám (M05)
export function CreateYeuCau() {
  const mut = useApiAction<CreateYeuCauVals>({
    method: 'POST',
    path: () => '/yeu-cau',
    invalidate: ['yeu-cau'],
    successText: 'Đã lập yêu cầu khám',
  });
  return (
    <FormModal<CreateYeuCauVals>
      title="Lập yêu cầu khám"
      buttonLabel="Lập yêu cầu"
      buttonIcon={<PlusOutlined />}
      width={640}
      onSubmit={(v) => mut.mutateAsync(v)}
      initialValues={{ mucDo: 'THUONG' }}
    >
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]}>
        <HocVienSelect />
      </Form.Item>
      <TruongYeuCau />
    </FormModal>
  );
}
