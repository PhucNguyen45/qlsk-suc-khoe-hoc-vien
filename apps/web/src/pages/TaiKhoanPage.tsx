import { Button, Form, Input, InputNumber, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../components/QueryTable';
import { FormModal } from '../components/FormModal';
import { useApiAction } from '../api/mutate';
import type { NguoiDung, Role } from '../types/schema';

const VAI_TRO: { value: Role; label: string }[] = [
  { value: 'VAN_THU', label: 'Văn thư' },
  { value: 'BAC_SI', label: 'Bác sĩ' },
  { value: 'CHU_NHIEM', label: 'Chủ nhiệm' },
  { value: 'QUAN_TRI', label: 'Quản trị' },
  { value: 'QUAN_Y_TD', label: 'Quân y tiểu đoàn' },
];

interface CreateTkVals { tenDangNhap: string; matKhau: string; hoTen: string; chucDanh?: string; vaiTro: Role; idTd?: number }

function CreateTaiKhoan() {
  const mut = useApiAction<CreateTkVals>({
    method: 'POST',
    path: () => '/tai-khoan',
    body: (v) => ({ ...v, idTd: v.vaiTro === 'QUAN_Y_TD' ? v.idTd : undefined, chucDanh: v.chucDanh || undefined }),
    invalidate: ['tai-khoan'],
    successText: 'Đã tạo tài khoản',
  });
  return (
    <FormModal<CreateTkVals> title="Tạo tài khoản" buttonLabel="Tạo tài khoản" onSubmit={(v) => mut.mutateAsync(v)}>
      <Form.Item name="tenDangNhap" label="Tên đăng nhập" rules={[{ required: true, pattern: /^[A-Za-z0-9_.]{3,50}$/, message: 'Chỉ gồm chữ, số, dấu chấm, gạch dưới (3–50 ký tự)' }]}>
        <Input />
      </Form.Item>
      <Form.Item name="matKhau" label="Mật khẩu (tối thiểu 8 ký tự)" rules={[{ required: true, min: 8 }]}><Input.Password /></Form.Item>
      <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, max: 100 }]}><Input /></Form.Item>
      <Form.Item name="chucDanh" label="Chức danh"><Input maxLength={100} /></Form.Item>
      <Form.Item name="vaiTro" label="Vai trò" rules={[{ required: true }]}><Select options={VAI_TRO} /></Form.Item>
      <Form.Item noStyle shouldUpdate={(p, c) => p.vaiTro !== c.vaiTro}>
        {({ getFieldValue }) =>
          getFieldValue('vaiTro') === 'QUAN_Y_TD' ? (
            <Form.Item name="idTd" label="Mã tiểu đoàn" rules={[{ required: true, message: 'Quân y tiểu đoàn phải gắn với một tiểu đoàn' }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          ) : null
        }
      </Form.Item>
    </FormModal>
  );
}

// Khóa hoặc mở lại tài khoản (M15)
function KhoaMo({ idNd, trangThai }: { idNd: number; trangThai: NguoiDung['TrangThai'] }) {
  const mut = useApiAction<{ idNd: number; trangThai: 'HOAT_DONG' | 'KHOA' }>({
    method: 'PATCH',
    path: (v) => `/tai-khoan/${v.idNd}`,
    body: (v) => ({ trangThai: v.trangThai }),
    invalidate: ['tai-khoan'],
    successText: 'Đã cập nhật tài khoản',
  });
  const next = trangThai === 'KHOA' ? 'HOAT_DONG' : 'KHOA';
  return (
    <Button type="link" danger={next === 'KHOA'} loading={mut.isPending} onClick={() => mut.mutate({ idNd, trangThai: next })}>
      {next === 'KHOA' ? 'Khóa' : 'Mở khóa'}
    </Button>
  );
}

const columns: ColumnsType<NguoiDung> = [
  { title: 'Mã', dataIndex: 'ID_ND' },
  { title: 'Tên đăng nhập', dataIndex: 'TenDangNhap' },
  { title: 'Họ tên', dataIndex: 'HoTen' },
  { title: 'Vai trò', dataIndex: 'VaiTro' },
  { title: 'Tiểu đoàn', dataIndex: 'ID_TD' },
  { title: 'Trạng thái', dataIndex: 'TrangThai' },
  { title: 'Số lần sai', dataIndex: 'SoLanDangNhapSai' },
  { title: 'Thao tác', render: (_, r) => <KhoaMo idNd={r.ID_ND} trangThai={r.TrangThai} /> },
];

export function TaiKhoanPage() {
  return (
    <QueryTable<NguoiDung>
      title="Tài khoản"
      queryKey="tai-khoan"
      path="/tai-khoan"
      columns={columns}
      rowKey="ID_ND"
      toolbar={<CreateTaiKhoan />}
    />
  );
}
