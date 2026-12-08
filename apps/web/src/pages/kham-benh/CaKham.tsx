import { useEffect } from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Descriptions,
  Flex,
  Form,
  Input,
  Skeleton,
  Steps,
  Typography,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { NhomBenhSelect } from '../../components/selects/NhomBenhSelect';
import { useApiAction } from '../../api/mutate';
import { formatDate, formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import type { DonThuoc, HocVienRow, LuotKham, YeuCauChiTiet } from '../../types/schema';
import { DanhSachDon } from '../luot-kham/DanhSachDon';
import { KetQua } from '../yeu-cau/ChiTietYeuCau';
import { ChuyenKemLyDo } from '../yeu-cau/ChuyenKemLyDo';
import { TienSu } from './TienSu';
import { useXuTri } from './useXuTri';
import { XuTri } from './XuTri';

/** Tiếp nhận và bắt đầu khám gộp một nút: đi qua đủ hai bước chuyển trạng thái của CSDL. */
function BuocTiepNhan({ yc, onTiepNhan }: { yc: YeuCauChiTiet; onTiepNhan: () => void }) {
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: async () => {
      const doi = (trangThaiMoi: string) =>
        api(`/yeu-cau/${yc.ID_YC}/trang-thai`, {
          method: 'PATCH',
          body: JSON.stringify({ trangThaiMoi }),
        });
      if (yc.TrangThai === 'DA_GUI') await doi('DA_TIEP_NHAN');
      await doi('DANG_KHAM');
    },
    onSuccess: onTiepNhan,
    onSettled: () => qc.invalidateQueries({ queryKey: ['yeu-cau'] }),
  });
  return (
    <Flex vertical gap={12}>
      {mut.isError && <Alert type="error" showIcon title={mut.error.message} />}
      <Flex gap={12} wrap align="center">
        <Button type="primary" size="large" loading={mut.isPending} onClick={() => mut.mutate()}>
          Tiếp nhận và bắt đầu khám
        </Button>
        <ChuyenKemLyDo idYc={yc.ID_YC} trangThaiMoi="TRA_LAI" label="Trả lại" />
      </Flex>
    </Flex>
  );
}

interface KhamVals {
  trieuChung?: string;
  nhomBenh?: string;
  chanDoan: string;
}

function BuocKham({ yc }: { yc: YeuCauChiTiet }) {
  const mut = useApiAction<KhamVals>({
    method: 'POST',
    path: () => '/luot-kham',
    // Hình thức nội trú được ghi khi lập bệnh án ở bước xử trí
    body: (v) => ({ ...v, loaiKham: 'NGOAI_TRU', idHv: yc.ID_HV, idYc: yc.ID_YC }),
    invalidate: ['luot-kham', 'bc-nhom'],
    successText: 'Đã lưu kết quả khám',
  });
  return (
    <Form<KhamVals>
      layout="vertical"
      initialValues={{ trieuChung: yc.TrieuChung }}
      onFinish={(v) => mut.mutate(v)}
    >
      <Form.Item name="trieuChung" label="Triệu chứng">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item
        name="chanDoan"
        label="Chẩn đoán"
        rules={[{ required: true, whitespace: true, message: 'Nhập chẩn đoán' }]}
      >
        <Input maxLength={500} />
      </Form.Item>
      <Form.Item name="nhomBenh" label="Nhóm bệnh">
        <NhomBenhSelect />
      </Form.Item>
      <Button type="primary" size="large" htmlType="submit" loading={mut.isPending}>
        Lưu kết quả khám
      </Button>
    </Form>
  );
}

interface TraVals {
  ketLuanChung: string;
  loiDan?: string;
  canTheoDoi: boolean;
}

function BuocXuTri({ yc, luotKham }: { yc: YeuCauChiTiet; luotKham: LuotKham }) {
  const xuTri = useXuTri(luotKham);
  // Lời dặn bác sĩ đã ghi trên đơn được lấy sẵn sang phần gửi tiểu đoàn, tránh bỏ sót
  const [form] = Form.useForm<TraVals>();
  const don = useList<DonThuoc>('don-thuoc', `/don-thuoc?idLk=${luotKham.ID_LK}`);
  const dan = [...new Set(don.data?.map((d) => d.GhiChu).filter(Boolean))].join('; ');
  useEffect(() => {
    if (dan && !form.isFieldTouched('loiDan')) form.setFieldValue('loiDan', dan.slice(0, 500));
  }, [dan, form]);
  const mut = useApiAction<TraVals>({
    method: 'POST',
    path: () => `/yeu-cau/${yc.ID_YC}/ket-qua`,
    body: (v) => ({ ...v, canChuyenTuyen: xuTri.huong === 'chuyen' }),
    invalidate: ['yeu-cau'],
    successText: 'Đã gửi kết quả về tiểu đoàn',
  });
  return (
    <Flex vertical gap={16}>
      <XuTri luotKham={luotKham} xuTri={xuTri} />
      <Card size="small" title="Trả kết quả cho tiểu đoàn">
        <Form<TraVals>
          form={form}
          layout="vertical"
          initialValues={{
            ketLuanChung: luotKham.ChanDoan ?? '',
            canTheoDoi: false,
          }}
          onFinish={(v) => mut.mutate(v)}
        >
          <Form.Item
            name="ketLuanChung"
            label="Kết luận"
            rules={[{ required: true, whitespace: true, message: 'Nhập kết luận' }]}
          >
            <Input maxLength={500} />
          </Form.Item>
          <Form.Item
            name="loiDan"
            label="Lời dặn gửi tiểu đoàn"
            extra="Quân y tiểu đoàn đọc được khi bạn gửi. Đã lấy sẵn từ đơn thuốc, sửa nếu cần."
          >
            <Input.TextArea rows={2} maxLength={500} />
          </Form.Item>
          <Form.Item name="canTheoDoi" valuePropName="checked">
            <Checkbox>Cần theo dõi</Checkbox>
          </Form.Item>
          <Button type="primary" size="large" htmlType="submit" loading={mut.isPending}>
            Gửi về tiểu đoàn và kết thúc
          </Button>
        </Form>
      </Card>
    </Flex>
  );
}

export function CaKham({ idYc, onTiepNhan }: { idYc: number; onTiepNhan: () => void }) {
  const yc = useQuery({
    queryKey: ['yeu-cau', idYc, 'chi-tiet'],
    queryFn: () => api<YeuCauChiTiet>(`/yeu-cau/${idYc}`),
  });
  const luot = useList<LuotKham>('luot-kham', `/luot-kham?idYc=${idYc}`);
  const idHv = yc.data?.ID_HV;
  const hv = useQuery({
    queryKey: ['hoc-vien', idHv],
    queryFn: () => api<HocVienRow>(`/hoc-vien/${idHv}`),
    enabled: !!idHv,
  });

  // Sang bước mới thì đưa màn hình về đầu ca
  const trangThai = yc.data?.TrangThai;
  const coLuot = !!luot.data?.length;
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [trangThai, coLuot]);

  if (yc.isLoading || luot.isLoading) return <Skeleton active />;
  if (!yc.data) return <Alert type="error" showIcon title={yc.error?.message} />;
  const ca = yc.data;
  const luotKham = luot.data?.[0];
  const dangCho = ca.TrangThai === 'DA_GUI' || ca.TrangThai === 'DA_TIEP_NHAN';
  const daXong = ca.TrangThai === 'DA_CO_KET_QUA';
  const buoc = daXong ? 3 : dangCho ? 0 : luotKham ? 2 : 1;
  const diUng = hv.data?.DiUng;
  const sinhHieu = [
    ca.NhietDo ? `${ca.NhietDo} °C` : null,
    ca.Mach ? `mạch ${ca.Mach}` : null,
    ca.HuyetAp ? `huyết áp ${ca.HuyetAp}` : null,
  ].filter(Boolean);

  return (
    <Card>
      <Flex vertical gap={16}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {ca.HoTen}
        </Typography.Title>
        <Steps
          size="small"
          current={buoc}
          items={[{ title: 'Tiếp nhận' }, { title: 'Khám' }, { title: 'Xử trí, trả kết quả' }]}
        />
        {diUng && diUng !== 'Không' && <Alert type="error" showIcon title={`Dị ứng: ${diUng}`} />}
        <Descriptions column={1} size="small" bordered>
          <Descriptions.Item label="Triệu chứng">
            {ca.TrieuChung || '—'}
            {ca.NgayBatDauTrieuChung && ` (từ ${formatDate(ca.NgayBatDauTrieuChung)})`}
          </Descriptions.Item>
          <Descriptions.Item label="Sinh hiệu tại đơn vị">
            {sinhHieu.join(', ') || '—'}
          </Descriptions.Item>
          {ca.TienSuBoSung && (
            <Descriptions.Item label="Tiểu đoàn ghi thêm">{ca.TienSuBoSung}</Descriptions.Item>
          )}
          {luotKham && (
            <Descriptions.Item label="Chẩn đoán">{luotKham.ChanDoan || '—'}</Descriptions.Item>
          )}
        </Descriptions>

        {!daXong && <TienSu idHv={ca.ID_HV} boQuaIdLk={luotKham?.ID_LK} />}

        {dangCho && <BuocTiepNhan yc={ca} onTiepNhan={onTiepNhan} />}
        {ca.TrangThai === 'DANG_KHAM' && !luotKham && <BuocKham yc={ca} />}
        {ca.TrangThai === 'DANG_KHAM' && luotKham && <BuocXuTri yc={ca} luotKham={luotKham} />}
        {daXong && (
          <>
            <KetQua idYc={ca.ID_YC} />
            {luotKham && <DanhSachDon nguon={{ idLk: luotKham.ID_LK }} />}
          </>
        )}
      </Flex>
    </Card>
  );
}

function NoiDungTrucTiep({ luotKham }: { luotKham: LuotKham }) {
  const xuTri = useXuTri(luotKham);
  const hv = useQuery({
    queryKey: ['hoc-vien', luotKham.ID_HV],
    queryFn: () => api<HocVienRow>(`/hoc-vien/${luotKham.ID_HV}`),
  });
  const diUng = hv.data?.DiUng;
  return (
    <Flex vertical gap={16}>
      <Typography.Title level={4} style={{ margin: 0 }}>
        {luotKham.HoTen}
      </Typography.Title>
      {diUng && diUng !== 'Không' && <Alert type="error" showIcon title={`Dị ứng: ${diUng}`} />}
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label="Khám lúc">{formatDateTime(luotKham.ThoiDiem)}</Descriptions.Item>
        <Descriptions.Item label="Triệu chứng">{luotKham.TrieuChung || '—'}</Descriptions.Item>
        <Descriptions.Item label="Chẩn đoán">{luotKham.ChanDoan || '—'}</Descriptions.Item>
      </Descriptions>
      <TienSu idHv={luotKham.ID_HV} boQuaIdLk={luotKham.ID_LK} />
      <XuTri luotKham={luotKham} xuTri={xuTri} />
    </Flex>
  );
}

/** Lượt khám không qua yêu cầu của tiểu đoàn: cùng phần xử trí, không có kết quả trả đơn vị. */
export function CaTrucTiep({ idLk }: { idLk: number }) {
  const luot = useList<LuotKham>('luot-kham', `/luot-kham?idLk=${idLk}`);
  const luotKham = luot.data?.[0];
  return (
    <Card>
      {luot.isLoading ? (
        <Skeleton active />
      ) : luotKham ? (
        <NoiDungTrucTiep luotKham={luotKham} />
      ) : (
        <Alert type="error" showIcon title={luot.error?.message ?? 'Không tìm thấy lượt khám'} />
      )}
    </Card>
  );
}
