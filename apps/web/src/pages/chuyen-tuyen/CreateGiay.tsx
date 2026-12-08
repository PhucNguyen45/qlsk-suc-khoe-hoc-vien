import { Alert, Form, Input, Select } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useApiAction } from '../../api/mutate';
import { FormModal } from '../../components/FormModal';
import { HocVienSelect } from '../../components/selects/HocVienSelect';
import { formatDateTime } from '../../format';
import type { NguonChuyen } from '../../types/schema';

interface Vals {
  idHv: number;
  hoSo?: string; // "lk:12" hoặc "ba:3"
  noiChuyenDen: string;
  lyDoChuyen: string;
  tinhTrangHienTai?: string;
  phuongTien?: string;
}

/** Chọn lượt khám hoặc bệnh án của học viên đang chọn trong form. */
function ChonHoSo() {
  const idHv = Form.useWatch<number | undefined>('idHv');
  const q = useQuery({
    queryKey: ['nguon-chuyen', idHv],
    queryFn: () => api<NguonChuyen>(`/chuyen-tuyen/nguon?idHv=${idHv}`),
    enabled: !!idHv,
  });
  const options = [
    ...(q.data?.benhAn ?? []).map((b) => ({
      value: `ba:${b.ID_BA}`,
      label: `Bệnh án ${b.ID_BA} · vào viện ${formatDateTime(b.NgayVaoVien)}`,
    })),
    ...(q.data?.luotKham ?? []).map((l) => ({
      value: `lk:${l.ID_LK}`,
      label: `Lượt khám ${l.ID_LK} · ${formatDateTime(l.ThoiDiem)}`,
    })),
  ];
  return (
    <Form.Item
      name="hoSo"
      label="Căn cứ chuyển (bệnh án hoặc lượt khám)"
      rules={[{ required: true }]}
    >
      <Select
        options={options}
        loading={q.isFetching}
        disabled={!idHv}
        placeholder={idHv ? 'Chọn hồ sơ' : 'Chọn học viên trước'}
      />
    </Form.Item>
  );
}

/** Các ô nội dung dùng chung cho lập và sửa giấy. */
export function NoiDungGiay() {
  return (
    <>
      <Form.Item
        name="noiChuyenDen"
        label="Nơi chuyển đến"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input maxLength={100} placeholder="Bệnh viện Quân y 103" />
      </Form.Item>
      <Form.Item
        name="lyDoChuyen"
        label="Lý do chuyển"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="tinhTrangHienTai" label="Tình trạng hiện tại">
        <Input.TextArea rows={2} maxLength={500} />
      </Form.Item>
      <Form.Item name="phuongTien" label="Phương tiện">
        <Input maxLength={100} />
      </Form.Item>
    </>
  );
}

/** Lập giấy chuyển tuyến (M11). Có nguon thì hồ sơ đã xác định sẵn. */
export function CreateGiay({
  nguon,
}: {
  nguon?: { idHv: number; ten: string; idLk?: number; idBa?: number };
}) {
  const mut = useApiAction<Vals>({
    method: 'POST',
    path: () => '/chuyen-tuyen',
    body: ({ hoSo, ...v }) => {
      const [loai, id] = hoSo?.split(':') ?? [];
      return {
        ...v,
        idLk: nguon ? nguon.idLk : loai === 'lk' ? Number(id) : undefined,
        idBa: nguon ? nguon.idBa : loai === 'ba' ? Number(id) : undefined,
      };
    },
    invalidate: ['chuyen-tuyen'],
    successText: 'Đã lập giấy chuyển tuyến, chờ chủ nhiệm duyệt',
  });
  return (
    <FormModal<Vals>
      title="Giấy chuyển tuyến"
      buttonLabel={nguon ? 'Chuyển tuyến' : 'Lập giấy'}
      buttonType={nguon ? 'default' : 'primary'}
      buttonIcon={<SendOutlined />}
      width={640}
      initialValues={{ idHv: nguon?.idHv }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      {nguon && (
        <Alert type="info" showIcon title={`Chuyển ${nguon.ten}`} style={{ marginBottom: 16 }} />
      )}
      <Form.Item name="idHv" label="Học viên" rules={[{ required: true }]} hidden={!!nguon}>
        <HocVienSelect />
      </Form.Item>
      {!nguon && <ChonHoSo />}
      <NoiDungGiay />
    </FormModal>
  );
}
