import { Col, Form, Input, InputNumber, Row, Segmented } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import { MUC_DO, toOptions } from '../../labels';
import type { MucDo } from '../../types/schema';

interface CreateYeuCauVals {
  idHv: number;
  trieuChung: string;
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
      <Form.Item name="mucDo" label="Mức độ">
        <Segmented block options={toOptions(MUC_DO)} />
      </Form.Item>
      <Form.Item name="trieuChung" label="Triệu chứng" rules={[{ required: true, max: 500 }]}>
        <Input.TextArea rows={3} showCount maxLength={500} />
      </Form.Item>
      <Row gutter={12}>
        <Col span={8}>
          <Form.Item name="nhietDo" label="Nhiệt độ (°C)">
            <InputNumber min={30} max={45} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="mach" label="Mạch (lần/phút)">
            <InputNumber min={0} max={255} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="huyetAp"
            label="Huyết áp"
            rules={[{ pattern: /^(\d{2,3}\/\d{2,3})?$/, message: 'Huyết áp dạng 120/80' }]}
          >
            <Input placeholder="120/80" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="tienSuBoSung" label="Tiền sử bổ sung">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}
