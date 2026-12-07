import { Col, Form, Input, Row, Segmented } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { LOAI_DOT, toOptions } from '../../labels';
import type { LoaiDot } from '../../types/schema';

interface CreateDotVals {
  tenDot: string;
  loaiDot: LoaiDot;
  ngayBatDau: string;
  ngayKetThuc: string;
  thoiHanXacNhan?: string;
}

export function CreateDotKham() {
  const mut = useApiAction<CreateDotVals>({
    method: 'POST',
    path: () => '/dot-kham',
    invalidate: ['dot-kham'],
    successText: 'Đã tạo đợt khám',
  });
  return (
    <FormModal<CreateDotVals>
      title="Tạo đợt khám"
      buttonLabel="Tạo đợt khám"
      buttonIcon={<PlusOutlined />}
      width={640}
      initialValues={{ loaiDot: 'DINH_KY' }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="tenDot" label="Tên đợt" rules={[{ required: true, max: 150 }]}>
        <Input />
      </Form.Item>
      <Form.Item name="loaiDot" label="Loại đợt" rules={[{ required: true }]}>
        <Segmented block options={toOptions(LOAI_DOT)} />
      </Form.Item>
      <Row gutter={12}>
        <Col span={8}>
          <Form.Item name="ngayBatDau" label="Từ ngày" rules={[{ required: true }]}>
            <DateInput />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="ngayKetThuc" label="Đến ngày" rules={[{ required: true }]}>
            <DateInput />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="thoiHanXacNhan" label="Hạn xác nhận">
            <DateInput />
          </Form.Item>
        </Col>
      </Row>
    </FormModal>
  );
}
