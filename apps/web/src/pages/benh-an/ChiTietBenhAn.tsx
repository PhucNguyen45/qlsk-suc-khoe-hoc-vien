import { coSapXep } from '../../components/sapXep';
import {
  Alert,
  Col,
  Descriptions,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Skeleton,
  Table,
  Typography,
} from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useApiAction } from '../../api/mutate';
import { NhomBenhSelect } from '../../components/selects/NhomBenhSelect';
import { useAuth } from '../../auth/useAuth';
import { FormModal } from '../../components/FormModal';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { TRANG_THAI_BENH_AN } from '../../labels';
import type { BenhAnChiTiet } from '../../types/schema';
import { CreateGiay } from '../chuyen-tuyen/CreateGiay';
import { DanhSachDon } from '../luot-kham/DanhSachDon';
import { KeDon } from '../luot-kham/KeDon';

const LAM_MOI = ['benh-an', 'ca-dieu-tri'];

interface DienBienVals {
  mach?: number;
  nhietDo?: number;
  huyetAp?: string;
  yLenh?: string;
  nhanXet?: string;
}

function GhiDienBien({ idBa }: { idBa: number }) {
  const mut = useApiAction<DienBienVals>({
    method: 'POST',
    path: () => `/benh-an/${idBa}/dien-bien`,
    // Ô số để trống trả về null, bỏ đi để không bị từ chối
    body: (v) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null)),
    invalidate: LAM_MOI,
    successText: 'Đã ghi diễn biến',
  });
  return (
    <FormModal<DienBienVals>
      title="Ghi diễn biến điều trị"
      buttonLabel="Ghi diễn biến"
      width={640}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Row gutter={12}>
        <Col span={8}>
          <Form.Item name="mach" label="Mạch (lần/phút)">
            <InputNumber min={20} max={250} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="nhietDo" label="Nhiệt độ (°C)">
            <InputNumber min={30} max={45} step={0.1} precision={1} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="huyetAp"
            label="Huyết áp"
            rules={[{ pattern: /^\d{2,3}\/\d{2,3}$/, message: 'Dạng 120/80' }]}
          >
            <Input placeholder="120/80" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="yLenh" label="Y lệnh">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="nhanXet" label="Nhận xét">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}

interface SuaVals {
  lyDoVaoVien?: string;
  nhomBenh?: string;
  chanDoanVaoVien?: string;
}

function SuaBenhAn({ ba }: { ba: BenhAnChiTiet }) {
  const mut = useApiAction<SuaVals>({
    method: 'PUT',
    path: () => `/benh-an/${ba.ID_BA}`,
    invalidate: LAM_MOI,
    successText: 'Đã cập nhật bệnh án',
  });
  return (
    <FormModal<SuaVals>
      title="Cập nhật bệnh án"
      buttonLabel="Cập nhật"
      buttonType="default"
      initialValues={{
        lyDoVaoVien: ba.LyDoVaoVien ?? undefined,
        nhomBenh: ba.NhomBenhChinh ?? undefined,
        chanDoanVaoVien: ba.ChanDoanVaoVien ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item name="lyDoVaoVien" label="Lý do vào viện">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="nhomBenh" label="Nhóm bệnh chính">
        <NhomBenhSelect />
      </Form.Item>
      <Form.Item name="chanDoanVaoVien" label="Chẩn đoán vào viện">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
    </FormModal>
  );
}

interface KetThucVals {
  chanDoanRaVien: string;
  tinhTrangRaVien: string;
}

function KetThucDieuTri({ idBa }: { idBa: number }) {
  const mut = useApiAction<KetThucVals>({
    method: 'POST',
    path: () => `/benh-an/${idBa}/ket-thuc`,
    invalidate: LAM_MOI,
    successText: 'Đã kết thúc điều trị',
  });
  return (
    <FormModal<KetThucVals>
      title="Kết thúc điều trị, cho ra viện"
      buttonLabel="Ra viện"
      buttonType="default"
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item
        name="chanDoanRaVien"
        label="Chẩn đoán ra viện"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item
        name="tinhTrangRaVien"
        label="Tình trạng ra viện"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input maxLength={200} placeholder="Khỏi / Đỡ / Không thay đổi" />
      </Form.Item>
    </FormModal>
  );
}

export function ChiTietBenhAn({ idBa }: { idBa: number }) {
  const { user } = useAuth();
  const bacSi = user?.vaiTro === 'BAC_SI';
  const q = useQuery({
    queryKey: ['benh-an', idBa],
    queryFn: () => api<BenhAnChiTiet>(`/benh-an/${idBa}`),
  });
  if (q.isLoading) return <Skeleton active />;
  if (!q.data) return <Alert type="error" showIcon title={q.error?.message} />;
  const ba = q.data;
  const dangDieuTri = ba.TrangThai === 'DANG_DIEU_TRI';

  return (
    <Flex vertical gap={16}>
      {ba.DiUng && ba.DiUng !== 'Không' && (
        <Alert type="error" showIcon title={`Dị ứng: ${ba.DiUng}`} />
      )}
      {bacSi && dangDieuTri && (
        <Flex gap={8} wrap>
          <GhiDienBien idBa={ba.ID_BA} />
          <KeDon hocVien={ba} nguon={{ idBa: ba.ID_BA }} />
          <SuaBenhAn ba={ba} />
          <CreateGiay nguon={{ idHv: ba.ID_HV, idBa: ba.ID_BA, ten: ba.HoTen }} />
          <KetThucDieuTri idBa={ba.ID_BA} />
        </Flex>
      )}
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Trạng thái">
          <StatusTag map={TRANG_THAI_BENH_AN} value={ba.TrangThai} />
        </Descriptions.Item>
        <Descriptions.Item label="Đơn vị">{ba.TenTieuDoan}</Descriptions.Item>
        <Descriptions.Item label="Vào viện">{formatDateTime(ba.NgayVaoVien)}</Descriptions.Item>
        <Descriptions.Item label="Lý do">{ba.LyDoVaoVien || '—'}</Descriptions.Item>
        <Descriptions.Item label="Nhóm bệnh">{ba.NhomBenhChinh || '—'}</Descriptions.Item>
        <Descriptions.Item label="Chẩn đoán vào">{ba.ChanDoanVaoVien || '—'}</Descriptions.Item>
        <Descriptions.Item label="Bác sĩ mở">{ba.TenBacSi}</Descriptions.Item>
        {!dangDieuTri && (
          <>
            <Descriptions.Item label="Ra viện">{formatDateTime(ba.NgayRaVien)}</Descriptions.Item>
            <Descriptions.Item label="Chẩn đoán ra">{ba.ChanDoanRaVien || '—'}</Descriptions.Item>
            <Descriptions.Item label="Tình trạng">{ba.TinhTrangRaVien || '—'}</Descriptions.Item>
          </>
        )}
      </Descriptions>
      <Typography.Title level={5} style={{ margin: 0 }}>
        Diễn biến điều trị
      </Typography.Title>
      <Table
        rowKey="ID_DB"
        size="small"
        pagination={false}
        scroll={{ x: 560 }}
        dataSource={ba.dienBien}
        locale={{ emptyText: 'Chưa ghi diễn biến' }}
        columns={coSapXep<BenhAnChiTiet['dienBien'][number]>([
          { title: 'Thời điểm', dataIndex: 'ThoiDiem', render: formatDateTime },
          { title: 'Mạch', dataIndex: 'Mach' },
          { title: 'Nhiệt độ', dataIndex: 'NhietDo' },
          { title: 'Huyết áp', dataIndex: 'HuyetAp' },
          { title: 'Y lệnh', dataIndex: 'YLenh' },
          { title: 'Nhận xét', dataIndex: 'NhanXet' },
        ])}
      />
      <Typography.Title level={5} style={{ margin: 0 }}>
        Đơn thuốc nội trú
      </Typography.Title>
      <DanhSachDon nguon={{ idBa: ba.ID_BA }} />
    </Flex>
  );
}
