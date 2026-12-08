import { Alert, Col, Form, Input, Row, Segmented } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import { LOAI_KHAM, toOptions } from '../../labels';
import type { LoaiKham } from '../../types/schema';

interface CreateLuotKhamVals {
  idHv: number;
  loaiKham: LoaiKham;
  trieuChung?: string;
  nhomBenh?: string;
  chanDoan?: string;
}

/** Ghi một lượt khám. yeuCau: lượt khám xuất phát từ yêu cầu của tiểu đoàn. */
export function CreateLuotKham(props: {
  yeuCau?: { ID_YC: number; ID_HV: number; HoTen: string; TrieuChung?: string };
  nhan?: string;
}) {
  const { yeuCau } = props;
  const mut = useApiAction<CreateLuotKhamVals>({
    method: 'POST',
    path: () => '/luot-kham',
    body: (v) => ({ ...v, idYc: yeuCau?.ID_YC }),
    invalidate: ['luot-kham', 'bc-nhom'],
    successText: 'Đã ghi lượt khám',
  });
  return (
    <FormModal<CreateLuotKhamVals>
      title="Ghi lượt khám"
      buttonLabel={props.nhan ?? 'Ghi lượt khám'}
      buttonIcon={<PlusOutlined />}
      width={640}
      initialValues={{
        idHv: yeuCau?.ID_HV,
        loaiKham: 'NGOAI_TRU',
        trieuChung: yeuCau?.TrieuChung,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      {yeuCau && (
        <Alert
          type="info"
          showIcon
          title={`Theo yêu cầu ${yeuCau.ID_YC} của ${yeuCau.HoTen}`}
          style={{ marginBottom: 16 }}
        />
      )}
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]} hidden={!!yeuCau}>
        <HocVienSelect />
      </Form.Item>
      <Form.Item name="loaiKham" label="Loại khám" rules={[{ required: true }]}>
        <Segmented block options={toOptions(LOAI_KHAM)} />
      </Form.Item>
      <Form.Item name="trieuChung" label="Triệu chứng">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Row gutter={12}>
        <Col span={9}>
          <Form.Item name="nhomBenh" label="Nhóm bệnh" extra="Dùng cho báo cáo">
            <Input maxLength={150} placeholder="Ví dụ: Hô hấp" />
          </Form.Item>
        </Col>
        <Col span={15}>
          <Form.Item name="chanDoan" label="Chẩn đoán">
            <Input maxLength={500} />
          </Form.Item>
        </Col>
      </Row>
    </FormModal>
  );
}
