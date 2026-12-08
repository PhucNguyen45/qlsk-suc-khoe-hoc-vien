import { Col, Form, Input, Row } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { NhomBenhSelect } from '../../components/selects/NhomBenhSelect';
import { HocVienSelect } from '../../components/selects/HocVienSelect';

interface CreateLuotKhamVals {
  idHv: number;
  trieuChung?: string;
  nhomBenh?: string;
  chanDoan: string;
}

/** Ghi lượt khám cho học viên đến thẳng Bệnh xá, không qua giấy đề nghị của tiểu đoàn. */
export function CreateLuotKham(props: { nhan: string; onCreated: (idLk: number) => void }) {
  const mut = useApiAction<CreateLuotKhamVals>({
    method: 'POST',
    path: () => '/luot-kham',
    body: (v) => ({ ...v, loaiKham: 'NGOAI_TRU' }),
    invalidate: ['luot-kham', 'bc-nhom'],
    successText: 'Đã ghi lượt khám',
  });
  return (
    <FormModal<CreateLuotKhamVals>
      title="Ghi lượt khám"
      buttonLabel={props.nhan}
      buttonIcon={<PlusOutlined />}
      width={640}
      onSubmit={async (v) => {
        const { idLk } = (await mut.mutateAsync(v)) as { idLk: number };
        props.onCreated(idLk);
      }}
    >
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]}>
        <HocVienSelect />
      </Form.Item>
      <Form.Item name="trieuChung" label="Triệu chứng">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Row gutter={12}>
        <Col span={9}>
          <Form.Item name="nhomBenh" label="Nhóm bệnh" extra="Dùng cho báo cáo">
            <NhomBenhSelect />
          </Form.Item>
        </Col>
        <Col span={15}>
          <Form.Item
            name="chanDoan"
            label="Chẩn đoán"
            rules={[{ required: true, whitespace: true, message: 'Nhập chẩn đoán' }]}
          >
            <Input maxLength={500} />
          </Form.Item>
        </Col>
      </Row>
    </FormModal>
  );
}
