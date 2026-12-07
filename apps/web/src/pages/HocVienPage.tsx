import { Form, Input, InputNumber, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction } from '../api/mutate';
import { useAuth } from '../auth/AuthContext';
import type { VTdHocVien } from '../types/schema';

interface CreateHocVienVals {
  hoTen: string; ngaySinh: string; gioiTinh: 'NAM' | 'NU'; capBac?: string;
  idDv: number; idTd: number; soCCCD: string; soBHYT?: string; sdt?: string; diUng?: string;
}

function CreateHocVien() {
  const mut = useApiAction<CreateHocVienVals>({
    method: 'POST',
    path: () => '/hoc-vien',
    invalidate: ['hoc-vien'],
    successText: 'Đã thêm học viên',
  });
  return (
    <FormModal<CreateHocVienVals> title="Thêm học viên" buttonLabel="Thêm học viên" onSubmit={(v) => mut.mutateAsync(v)}>
      <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, max: 100 }]}><Input /></Form.Item>
      <Form.Item name="ngaySinh" label="Ngày sinh" rules={[{ required: true }]}><Input type="date" /></Form.Item>
      <Form.Item name="gioiTinh" label="Giới tính" rules={[{ required: true }]}>
        <Select options={[{ value: 'NAM', label: 'Nam' }, { value: 'NU', label: 'Nữ' }]} />
      </Form.Item>
      <Form.Item name="capBac" label="Cấp bậc"><Input maxLength={30} /></Form.Item>
      <Form.Item name="idDv" label="Mã đơn vị (lớp/đại đội)" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="idTd" label="Mã tiểu đoàn" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="soCCCD" label="Số CCCD (12 chữ số)" rules={[{ required: true, pattern: /^\d{12}$/, message: 'Số CCCD phải gồm đúng 12 chữ số' }]}>
        <Input maxLength={12} />
      </Form.Item>
      <Form.Item name="soBHYT" label="Số BHYT"><Input maxLength={15} /></Form.Item>
      <Form.Item name="sdt" label="Số điện thoại"><Input maxLength={15} /></Form.Item>
      <Form.Item name="diUng" label="Dị ứng"><Input maxLength={200} /></Form.Item>
    </FormModal>
  );
}

const columns: ColumnsType<VTdHocVien> = [
  { title: 'Mã HV', dataIndex: 'ID_HV' },
  { title: 'Họ tên', dataIndex: 'HoTen' },
  { title: 'Mã đơn vị (lớp/đại đội)', dataIndex: 'ID_DV' },
  { title: 'Mã tiểu đoàn', dataIndex: 'ID_TD' },
];

export function HocVienPage() {
  const { user } = useAuth();
  return (
    <QueryTable<VTdHocVien>
      title="Học viên"
      queryKey="hoc-vien"
      path="/hoc-vien"
      columns={columns}
      rowKey="ID_HV"
      toolbar={user?.vaiTro === 'VAN_THU' ? <CreateHocVien /> : undefined}
    />
  );
}
