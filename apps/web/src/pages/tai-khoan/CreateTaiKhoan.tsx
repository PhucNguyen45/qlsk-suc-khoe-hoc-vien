import { Form, Input, Select } from 'antd';
import { UserAddOutlined } from '@ant-design/icons';
import { FormModal } from '../../components/FormModal';
import { useApiAction } from '../../api/mutate';
import { TieuDoanSelect } from '../../components/selects/TieuDoanSelect';
import { ROLE_INFO } from '../../roles';
import type { Role } from '../../types/schema';

const VAI_TRO = Object.entries(ROLE_INFO).map(([value, { label }]) => ({ value, label }));

interface CreateTkVals {
  tenDangNhap: string;
  matKhau: string;
  hoTen: string;
  chucDanh?: string;
  vaiTro: Role;
  idTd?: number;
}

export function CreateTaiKhoan() {
  const mut = useApiAction<CreateTkVals>({
    method: 'POST',
    path: () => '/tai-khoan',
    body: (v) => ({ ...v, idTd: v.vaiTro === 'QUAN_Y_TD' ? v.idTd : undefined }),
    invalidate: ['tai-khoan'],
    successText: 'Đã tạo tài khoản',
  });
  return (
    <FormModal<CreateTkVals>
      title="Tạo tài khoản"
      buttonLabel="Tạo tài khoản"
      buttonIcon={<UserAddOutlined />}
      onSubmit={(v) => mut.mutateAsync(v)}
    >
      <Form.Item
        name="tenDangNhap"
        label="Tên đăng nhập"
        rules={[
          {
            required: true,
            pattern: /^[A-Za-z0-9_.]{3,50}$/,
            message: 'Chỉ gồm chữ, số, dấu chấm, gạch dưới (3–50 ký tự)',
          },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="matKhau"
        label="Mật khẩu (tối thiểu 8 ký tự)"
        rules={[{ required: true, min: 8 }]}
      >
        <Input.Password />
      </Form.Item>
      <Form.Item name="hoTen" label="Họ tên" rules={[{ required: true, max: 100 }]}>
        <Input />
      </Form.Item>
      <Form.Item name="chucDanh" label="Chức danh">
        <Input maxLength={100} />
      </Form.Item>
      <Form.Item name="vaiTro" label="Vai trò" rules={[{ required: true }]}>
        <Select options={VAI_TRO} />
      </Form.Item>
      <Form.Item noStyle shouldUpdate={(p, c) => p.vaiTro !== c.vaiTro}>
        {({ getFieldValue }) =>
          getFieldValue('vaiTro') === 'QUAN_Y_TD' ? (
            <Form.Item
              name="idTd"
              label="Tiểu đoàn"
              rules={[{ required: true, message: 'Quân y tiểu đoàn phải gắn với một tiểu đoàn' }]}
            >
              <TieuDoanSelect />
            </Form.Item>
          ) : null
        }
      </Form.Item>
    </FormModal>
  );
}
