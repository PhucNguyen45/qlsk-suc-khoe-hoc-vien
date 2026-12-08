import { Col, Form, Input, Row, Select } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { DateInput } from '../../components/DateInput';
import { DonViSelect } from '../../components/selects/DonViSelect';
import { TieuDoanSelect } from '../../components/selects/TieuDoanSelect';
import { GIOI_TINH, toOptions } from '../../labels';
import type { GioiTinh, HocVienRow } from '../../types/schema';

interface HocVienVals {
  hoTen: string;
  ngaySinh: string;
  gioiTinh: GioiTinh;
  capBac?: string;
  idDv: number;
  idTd: number;
  soCCCD: string;
  soBHYT?: string;
  sdt?: string;
  diUng?: string;
}

/** Chọn tiểu đoàn trước, rồi mới chọn đại đội/lớp thuộc tiểu đoàn đó. */
function DonViFields() {
  const form = Form.useFormInstance();
  const idTd = Form.useWatch('idTd', form);
  return (
    <>
      <Col span={12}>
        <Form.Item name="idTd" label="Tiểu đoàn" rules={[{ required: true }]}>
          <TieuDoanSelect onChange={() => form.resetFields(['idDv'])} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="idDv" label="Đại đội / lớp" rules={[{ required: true }]}>
          <DonViSelect idTd={idTd} />
        </Form.Item>
      </Col>
    </>
  );
}

function TruongHoSo({ sua }: { sua?: boolean }) {
  return (
    <Row gutter={12}>
      <Col span={24}>
        <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, max: 100 }]}>
          <Input />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="ngaySinh" label="Ngày sinh" rules={[{ required: true }]}>
          <DateInput />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="gioiTinh" label="Giới tính" rules={[{ required: true }]}>
          <Select options={toOptions(GIOI_TINH)} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="capBac" label="Cấp bậc">
          <Input maxLength={30} />
        </Form.Item>
      </Col>
      <DonViFields />
      <Col span={12}>
        <Form.Item
          name="soCCCD"
          label={sua ? 'Số CCCD (để trống nếu không đổi)' : 'Số CCCD (12 chữ số)'}
          rules={[
            { required: !sua, pattern: /^\d{12}$/, message: 'Số CCCD phải gồm đúng 12 chữ số' },
          ]}
        >
          <Input maxLength={12} showCount />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="soBHYT" label="Số BHYT">
          <Input maxLength={15} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="sdt" label="Số điện thoại">
          <Input maxLength={15} />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="diUng" label="Dị ứng">
          <Input maxLength={200} placeholder="Để trống nếu không có" />
        </Form.Item>
      </Col>
    </Row>
  );
}

export function CreateHocVien() {
  const mut = useApiAction<HocVienVals>({
    method: 'POST',
    path: () => '/hoc-vien',
    invalidate: ['hoc-vien'],
    successText: 'Đã thêm học viên',
  });
  return (
    <FormModal<HocVienVals>
      title="Thêm học viên"
      buttonLabel="Thêm học viên"
      buttonIcon={<PlusOutlined />}
      width={680}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <TruongHoSo />
    </FormModal>
  );
}

/** Cập nhật hồ sơ khi đơn vị báo thay đổi nhân sự (chuyển lớp, thăng cấp, dị ứng...). */
export function SuaHocVien({ hocVien }: { hocVien: HocVienRow }) {
  const mut = useApiAction<HocVienVals>({
    method: 'PUT',
    path: () => `/hoc-vien/${hocVien.ID_HV}`,
    invalidate: ['hoc-vien'],
    successText: 'Đã lưu hồ sơ',
  });
  return (
    <FormModal<HocVienVals>
      title="Sửa hồ sơ"
      buttonLabel="Sửa hồ sơ"
      buttonIcon={<EditOutlined />}
      width={680}
      initialValues={{
        hoTen: hocVien.HoTen,
        ngaySinh: hocVien.NgaySinh?.slice(0, 10),
        gioiTinh: hocVien.GioiTinh,
        capBac: hocVien.CapBac ?? undefined,
        idTd: hocVien.ID_TD,
        idDv: hocVien.ID_DV,
        soBHYT: hocVien.SoBHYT ?? undefined,
        sdt: hocVien.SDT ?? undefined,
        diUng: hocVien.DiUng ?? undefined,
      }}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <TruongHoSo sua />
    </FormModal>
  );
}
