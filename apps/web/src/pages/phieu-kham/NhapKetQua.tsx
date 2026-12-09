import { useState } from 'react';
import { chiSoBatThuong, huyetApCao } from './huyetApCao';
import {
  Alert,
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Typography,
} from 'antd';
import { SaveOutlined, SendOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, post, put } from '../../api/client';
import { DateInput } from '../../components/DateInput';
import type { PhieuKhamChiTiet } from '../../types/schema';
import { LOAI_SUC_KHOE } from './loaiSucKhoe';
import { Bmi } from './Bmi';

interface NhapVals {
  ngayKham: string;
  chieuCao?: number | null;
  canNang?: number | null;
  chiTieu: Record<string, string | undefined>;
  chuyenKhoa: Record<string, { diemSo?: number; lyDo?: string } | undefined>;
}

const DIEM = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: n }));

/** Ghi lần lượt thể lực, chỉ tiêu, điểm chuyên khoa. */
async function luu(idPk: number, v: NhapVals) {
  await put(`/phieu-kham/${idPk}`, {
    ngayKham: v.ngayKham,
    chieuCao: v.chieuCao ?? undefined,
    canNang: v.canNang ?? undefined,
  });
  const chiTieu = Object.entries(v.chiTieu)
    .filter(([, giaTri]) => giaTri !== undefined)
    .map(([maCt, giaTri]) => ({ maCt, giaTri }));
  if (chiTieu.length) await put(`/phieu-kham/${idPk}/chi-tieu`, { items: chiTieu });
  const chuyenKhoa = Object.entries(v.chuyenKhoa).flatMap(([maCk, kq]) =>
    kq?.diemSo ? [{ maCk, diemSo: kq.diemSo, lyDo: kq.lyDo || undefined }] : [],
  );
  if (chuyenKhoa.length) await put(`/phieu-kham/${idPk}/chuyen-khoa`, { items: chuyenKhoa });
}

/** Bác sĩ nhập kết quả khi phiếu đang khám hoặc bị trả lại. */
export function NhapKetQua({ phieu }: { phieu: PhieuKhamChiTiet }) {
  const [form] = Form.useForm<NhapVals>();
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [guiDuyet, setGuiDuyet] = useState<{ loaiSucKhoe?: number; ketLuan?: string } | null>(null);
  const [batThuong, setBatThuong] = useState<string[]>([]);

  const initialValues: NhapVals = {
    ngayKham: phieu.NgayKham.slice(0, 10),
    chieuCao: phieu.ChieuCao,
    canNang: phieu.CanNang,
    chiTieu: Object.fromEntries(phieu.chiTieu.map((c) => [c.MaCT, c.GiaTri ?? undefined])),
    chuyenKhoa: Object.fromEntries(
      phieu.chuyenKhoa.map((c) => [
        c.MaCK,
        { diemSo: c.DiemSo ?? undefined, lyDo: c.LyDo ?? undefined },
      ]),
    ),
  };

  /** Chạy một thao tác ghi; trả false nếu thất bại (lỗi đã hiện cho người dùng). */
  async function thucHien(viec: () => Promise<unknown>, thanhCong?: string) {
    setBusy(true);
    try {
      await viec();
      if (thanhCong) message.success(thanhCong);
      return true;
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Lỗi không xác định');
      return false;
    } finally {
      setBusy(false);
    }
  }

  const lamMoi = () => qc.invalidateQueries({ queryKey: ['phieu-kham'] });

  async function luuNhap() {
    const v = await form.validateFields();
    if (await thucHien(() => luu(phieu.ID_PK, v), 'Đã lưu kết quả khám')) lamMoi();
  }

  async function moGuiDuyet() {
    const v = await form.validateFields();
    if (!(await thucHien(() => luu(phieu.ID_PK, v)))) return;
    // Gợi ý theo điểm cao nhất (kém nhất) trong các chuyên khoa; bác sĩ vẫn quyết định
    const diem = Object.values(v.chuyenKhoa).flatMap((k) => (k?.diemSo ? [k.diemSo] : []));
    setBatThuong(chiSoBatThuong(v));
    setGuiDuyet({ loaiSucKhoe: diem.length ? Math.max(...diem) : undefined });
  }

  async function xacNhanGui(v: { loaiSucKhoe: number; ketLuan?: string }) {
    const ok = await thucHien(
      () =>
        post(`/phieu-kham/${phieu.ID_PK}/gui-duyet`, {
          loaiSucKhoe: v.loaiSucKhoe,
          ketLuan: v.ketLuan || undefined,
        }),
      'Đã gửi phiếu cho chủ nhiệm duyệt',
    );
    if (!ok) return;
    setGuiDuyet(null);
    lamMoi(); // đọc lại phiếu, trang chuyển sang chế độ chỉ xem
  }

  return (
    <Form form={form} layout="vertical" initialValues={initialValues}>
      <Flex vertical gap={16}>
        <Card title="Thể lực">
          <Row gutter={16}>
            <Col xs={24} md={6}>
              <Form.Item name="ngayKham" label="Ngày khám" rules={[{ required: true }]}>
                <DateInput />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="chieuCao" label="Chiều cao (cm)">
                <InputNumber min={100} max={220} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="canNang" label="Cân nặng (kg)">
                <InputNumber min={20} max={200} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item shouldUpdate label="BMI">
                {() => (
                  <Bmi
                    chieuCao={form.getFieldValue('chieuCao')}
                    canNang={form.getFieldValue('canNang')}
                  />
                )}
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Chỉ tiêu và cận lâm sàng">
          <Row gutter={16}>
            {phieu.chiTieu.map((c) => (
              <Col key={c.MaCT} xs={24} sm={12} lg={8}>
                <Form.Item
                  noStyle
                  shouldUpdate={(a, b) => a.chiTieu?.[c.MaCT] !== b.chiTieu?.[c.MaCT]}
                >
                  {() => {
                    // Huyết áp cao được đánh dấu ngay khi nhập (mục 8.2)
                    const cao =
                      c.MaCT === 'HUYET_AP' && huyetApCao(form.getFieldValue(['chiTieu', c.MaCT]));
                    return (
                      <Form.Item
                        name={['chiTieu', c.MaCT]}
                        label={c.TenCT}
                        validateStatus={cao ? 'warning' : undefined}
                        help={cao ? 'Huyết áp từ 140/90 mmHg, cần theo dõi' : undefined}
                      >
                        <Input maxLength={200} suffix={c.DonViTinh} />
                      </Form.Item>
                    );
                  }}
                </Form.Item>
              </Col>
            ))}
          </Row>
        </Card>

        <Card title="Chuyên khoa (điểm 1 là tốt nhất, 6 là kém nhất)">
          {phieu.chuyenKhoa.map((c) => (
            <Row key={c.MaCK} gutter={16} align="middle">
              <Col xs={24} md={5}>
                <Typography.Paragraph strong>{c.TenCK}</Typography.Paragraph>
              </Col>
              <Col xs={24} md={9}>
                <Form.Item name={['chuyenKhoa', c.MaCK, 'diemSo']} aria-label={`Điểm ${c.TenCK}`}>
                  <Radio.Group optionType="button" buttonStyle="solid" options={DIEM} />
                </Form.Item>
              </Col>
              <Col xs={24} md={10}>
                <Form.Item name={['chuyenKhoa', c.MaCK, 'lyDo']}>
                  <Input maxLength={500} placeholder="Nhận xét / lý do" />
                </Form.Item>
              </Col>
            </Row>
          ))}
        </Card>

        <Card
          size="small"
          style={{ position: 'sticky', bottom: 12, boxShadow: '0 4px 16px rgb(15 23 42 / 12%)' }}
        >
          <Flex justify="flex-end" gap={12}>
            <Button icon={<SaveOutlined />} loading={busy} onClick={luuNhap}>
              Lưu
            </Button>
            <Button type="primary" icon={<SendOutlined />} loading={busy} onClick={moGuiDuyet}>
              Gửi duyệt
            </Button>
          </Flex>
        </Card>
      </Flex>

      <Modal
        title="Gửi phiếu cho chủ nhiệm duyệt"
        open={guiDuyet !== null}
        onCancel={() => setGuiDuyet(null)}
        okText="Gửi duyệt"
        cancelText="Hủy"
        confirmLoading={busy}
        okButtonProps={{ htmlType: 'submit' }}
        destroyOnHidden
        modalRender={(dom) => (
          <Form layout="vertical" initialValues={guiDuyet ?? undefined} onFinish={xacNhanGui}>
            {dom}
          </Form>
        )}
      >
        {/* Mục 8.4: giá trị bất thường phải được bác sĩ xác nhận */}
        {batThuong.length > 0 && (
          <>
            <Alert
              type="warning"
              showIcon
              title={`Chỉ số bất thường: ${batThuong.join(', ')}`}
              style={{ marginBottom: 12 }}
            />
            <Form.Item
              name="daKiemTra"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, v) =>
                    v ? Promise.resolve() : Promise.reject(new Error('Xác nhận trước khi gửi')),
                },
              ]}
            >
              <Checkbox>Tôi đã kiểm tra và xác nhận các chỉ số này</Checkbox>
            </Form.Item>
          </>
        )}
        <Form.Item
          name="loaiSucKhoe"
          label="Phân loại sức khỏe đề xuất"
          extra="Gợi ý sẵn theo điểm chuyên khoa kém nhất"
          rules={[{ required: true, message: 'Chọn loại sức khỏe' }]}
        >
          <Radio.Group block optionType="button" buttonStyle="solid" options={LOAI_SUC_KHOE} />
        </Form.Item>
        <Form.Item name="ketLuan" label="Kết luận">
          <Input.TextArea rows={3} maxLength={500} showCount />
        </Form.Item>
      </Modal>
    </Form>
  );
}
