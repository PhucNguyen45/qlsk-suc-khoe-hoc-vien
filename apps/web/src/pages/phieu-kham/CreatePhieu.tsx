import { Col, Form, InputNumber, Row, Select } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import { useList } from '../../hooks/useList';
import type { DotKham } from '../../types/schema';

interface CreatePhieuVals {
  idHv: number;
  idDk: number;
  ngayKham: string;
  chieuCao?: number;
  canNang?: number;
}

/** Lập phiếu khám đợt cho một học viên rồi mở phiếu để nhập kết quả. */
export function CreatePhieu() {
  const navigate = useNavigate();
  const dotKham = useList<DotKham>('dot-kham', '/dot-kham');
  const mut = useApiAction<CreatePhieuVals>({
    method: 'POST',
    path: () => '/phieu-kham',
    invalidate: ['phieu-kham'],
    successText: 'Đã lập phiếu khám',
  });
  return (
    <FormModal<CreatePhieuVals>
      title="Lập phiếu khám"
      buttonLabel="Lập phiếu"
      buttonIcon={<PlusOutlined />}
      width={600}
      initialValues={{ ngayKham: dayjs().format('YYYY-MM-DD') }}
      onSubmit={async (v) => {
        const { idPk } = (await mut.mutateAsync(v)) as { idPk: number };
        navigate(`/phieu-kham/${idPk}`);
      }}
    >
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]}>
        <HocVienSelect />
      </Form.Item>
      <Form.Item name="idDk" label="Đợt khám" rules={[{ required: true }]}>
        <Select
          placeholder="Chọn đợt khám"
          loading={dotKham.isLoading}
          // Chỉ đợt đang khám mới lập được phiếu
          options={dotKham.data
            ?.filter((d) => d.TrangThai === 'DANG_KHAM')
            .map((d) => ({ value: d.ID_DK, label: d.TenDot }))}
        />
      </Form.Item>
      <Row gutter={12}>
        <Col span={8}>
          <Form.Item name="ngayKham" label="Ngày khám" rules={[{ required: true }]}>
            <DateInput />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="chieuCao" label="Chiều cao (cm)">
            <InputNumber min={100} max={220} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="canNang" label="Cân nặng (kg)">
            <InputNumber min={20} max={200} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
    </FormModal>
  );
}
