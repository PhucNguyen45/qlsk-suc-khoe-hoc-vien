import { Button, Popconfirm } from 'antd';
import { LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { useApiAction } from '../../api/mutate';
import type { NguoiDung } from '../../types/schema';

// Khóa hoặc mở lại tài khoản (M15)
export function KhoaMo({ idNd, trangThai }: { idNd: number; trangThai: NguoiDung['TrangThai'] }) {
  const mut = useApiAction<{ idNd: number; trangThai: 'HOAT_DONG' | 'KHOA' }>({
    method: 'PATCH',
    path: (v) => `/tai-khoan/${v.idNd}`,
    body: (v) => ({ trangThai: v.trangThai }),
    invalidate: ['tai-khoan'],
    successText: 'Đã cập nhật tài khoản',
  });
  const khoa = trangThai !== 'KHOA';
  return (
    <Popconfirm
      title={khoa ? 'Khóa tài khoản này?' : 'Mở khóa tài khoản này?'}
      description={khoa ? 'Người dùng sẽ không thao tác hay đăng nhập được nữa.' : undefined}
      okText={khoa ? 'Khóa' : 'Mở khóa'}
      cancelText="Không"
      okButtonProps={{ danger: khoa }}
      onConfirm={() =>
        mut.mutateAsync({ idNd, trangThai: khoa ? 'KHOA' : 'HOAT_DONG' }).catch(() => undefined)
      }
    >
      <Button
        type="link"
        danger={khoa}
        icon={khoa ? <LockOutlined /> : <UnlockOutlined />}
        loading={mut.isPending}
      >
        {khoa ? 'Khóa' : 'Mở khóa'}
      </Button>
    </Popconfirm>
  );
}
