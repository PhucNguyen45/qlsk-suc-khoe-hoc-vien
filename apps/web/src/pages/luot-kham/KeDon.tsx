import { Alert, Button, Col, Form, Input, InputNumber, Row } from 'antd';
import { DeleteOutlined, MedicineBoxOutlined, PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';

interface DongThuoc {
  tenThuoc: string;
  hamLuong?: string;
  lieuDung?: string;
  duongDung?: string;
  soNgayDung: number;
}
interface KeDonVals {
  thuoc: DongThuoc[];
  ghiChu?: string;
}

const DONG_MOI = { tenThuoc: '', duongDung: 'Uống', soNgayDung: 3 };

/** Kê đơn ngoại trú (theo lượt khám) hoặc nội trú (theo bệnh án). */
export function KeDon(props: {
  hocVien: { ID_HV: number; HoTen: string; DiUng: string | null };
  nguon: { idLk: number } | { idBa: number };
}) {
  const { hocVien } = props;
  const mut = useApiAction<KeDonVals>({
    method: 'POST',
    path: () => '/don-thuoc',
    body: (v) => ({
      idHv: hocVien.ID_HV,
      ...props.nguon,
      ghiChu: v.ghiChu,
      // Ô để trống không gửi lên; số thứ tự theo vị trí dòng
      thuoc: v.thuoc.map((t, i) => ({
        stt: i + 1,
        tenThuoc: t.tenThuoc,
        hamLuong: t.hamLuong || undefined,
        lieuDung: t.lieuDung || undefined,
        duongDung: t.duongDung || undefined,
        soNgayDung: t.soNgayDung,
      })),
    }),
    invalidate: ['don-thuoc', 'luot-kham'],
    successText: 'Đã kê đơn',
  });
  return (
    <FormModal<KeDonVals>
      title={`Kê đơn cho ${hocVien.HoTen}`}
      buttonLabel="Kê đơn"
      buttonIcon={<MedicineBoxOutlined />}
      width={860}
      initialValues={{ thuoc: [DONG_MOI] }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      {hocVien.DiUng && hocVien.DiUng !== 'Không' && (
        <Alert
          type="error"
          showIcon
          title={`Học viên dị ứng: ${hocVien.DiUng}`}
          style={{ marginBottom: 16 }}
        />
      )}
      <Form.List name="thuoc">
        {(fields, { add, remove }) => (
          <>
            {fields.map((f, i) => (
              <Row key={f.key} gutter={8} align="bottom">
                <Col span={7}>
                  <Form.Item
                    name={[f.name, 'tenThuoc']}
                    label={`Thuốc ${i + 1}`}
                    rules={[{ required: true, whitespace: true, message: 'Nhập tên thuốc' }]}
                  >
                    <Input maxLength={200} />
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item name={[f.name, 'hamLuong']} label="Hàm lượng">
                    <Input maxLength={50} placeholder="500mg" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name={[f.name, 'lieuDung']} label="Liều dùng">
                    <Input maxLength={100} placeholder="1 viên x 3 lần/ngày" />
                  </Form.Item>
                </Col>
                <Col span={3}>
                  <Form.Item name={[f.name, 'duongDung']} label="Đường dùng">
                    <Input maxLength={50} />
                  </Form.Item>
                </Col>
                <Col span={3}>
                  <Form.Item
                    name={[f.name, 'soNgayDung']}
                    label="Số ngày"
                    rules={[{ required: true, message: 'Số ngày' }]}
                  >
                    <InputNumber min={1} max={255} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={1}>
                  <Form.Item>
                    <Button
                      danger
                      type="text"
                      aria-label="Xóa dòng"
                      icon={<DeleteOutlined />}
                      disabled={fields.length === 1}
                      onClick={() => remove(f.name)}
                    />
                  </Form.Item>
                </Col>
              </Row>
            ))}
            <Button type="dashed" icon={<PlusOutlined />} onClick={() => add(DONG_MOI)} block>
              Thêm thuốc
            </Button>
          </>
        )}
      </Form.List>
      <Form.Item name="ghiChu" label="Lời dặn trên đơn" style={{ marginTop: 16 }}>
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}
