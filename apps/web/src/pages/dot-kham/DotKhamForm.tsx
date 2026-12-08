import { Col, Form, Input, Row, Segmented } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { FormModal } from '../../components/FormModal';
import { LOAI_DOT, toOptions } from '../../labels';
import type { DotKham, LoaiDot } from '../../types/schema';

interface DotVals {
  tenDot: string;
  loaiDot: LoaiDot;
  ngayBatDau: string;
  ngayKetThuc: string;
  thoiHanXacNhan?: string;
}

function TruongDot() {
  return (
    <>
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
    </>
  );
}

export function CreateDotKham() {
  const mut = useApiAction<DotVals>({
    method: 'POST',
    path: () => '/dot-kham',
    invalidate: ['dot-kham'],
    successText: 'Đã tạo đợt khám',
  });
  return (
    <FormModal<DotVals>
      title="Tạo đợt khám"
      buttonLabel="Tạo đợt khám"
      buttonIcon={<PlusOutlined />}
      width={640}
      initialValues={{ loaiDot: 'DINH_KY' }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <TruongDot />
    </FormModal>
  );
}

/** Sửa kế hoạch khi đợt còn nháp. */
export function SuaDotKham({ dot }: { dot: DotKham }) {
  const mut = useApiAction<DotVals>({
    method: 'PUT',
    path: () => `/dot-kham/${dot.ID_DK}`,
    invalidate: ['dot-kham'],
    successText: 'Đã lưu đợt khám',
  });
  return (
    <FormModal<DotVals>
      title="Sửa đợt khám"
      buttonLabel="Sửa"
      buttonType="link"
      width={640}
      initialValues={{
        tenDot: dot.TenDot,
        loaiDot: dot.LoaiDot,
        ngayBatDau: dot.NgayBatDau?.slice(0, 10),
        ngayKetThuc: dot.NgayKetThuc?.slice(0, 10),
        thoiHanXacNhan: dot.ThoiHanXacNhan?.slice(0, 10),
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <TruongDot />
    </FormModal>
  );
}
