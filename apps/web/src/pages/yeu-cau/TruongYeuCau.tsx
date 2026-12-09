import { Col, Form, Input, InputNumber, Row, Radio } from 'antd';
import { DateInput } from '../../components/DateInput';
import { MUC_DO, toOptions } from '../../labels';

/** Các mục của giấy đề nghị khám (MB04). boSung: chỉ điền mục cần sửa. */
export function TruongYeuCau({ boSung }: { boSung?: boolean }) {
  return (
    <>
      <Form.Item name="mucDo" label="Mức độ">
        <Radio.Group block optionType="button" buttonStyle="solid" options={toOptions(MUC_DO)} />
      </Form.Item>
      <Form.Item name="trieuChung" label="Triệu chứng" rules={[{ required: !boSung, max: 500 }]}>
        <Input.TextArea rows={3} showCount maxLength={500} />
      </Form.Item>
      <Form.Item name="ngayBatDauTrieuChung" label="Ngày bắt đầu có triệu chứng">
        <DateInput />
      </Form.Item>
      <Row gutter={12}>
        <Col span={8}>
          <Form.Item name="nhietDo" label="Nhiệt độ (°C)">
            <InputNumber min={35} max={43} step={0.1} style={{ width: '100%' }} />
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
    </>
  );
}
