import { Button, Descriptions, Flex, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { formatDateTime } from '../../format';
import { LOAI_KHAM } from '../../labels';
import type { LuotKham } from '../../types/schema';
import { DanhSachDon } from './DanhSachDon';

/** Một dòng sổ khám: chỉ tra cứu. Muốn kê đơn, nhập viện, chuyển tuyến thì mở ca khám. */
export function ThongTinLuotKham({ luotKham }: { luotKham: LuotKham }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const sinhHieu = [
    luotKham.NhietDo ? `${luotKham.NhietDo} °C` : null,
    luotKham.Mach ? `mạch ${luotKham.Mach}` : null,
    luotKham.HuyetAp ? `huyết áp ${luotKham.HuyetAp}` : null,
  ].filter(Boolean);
  return (
    <Flex vertical gap={16}>
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Thời điểm">{formatDateTime(luotKham.ThoiDiem)}</Descriptions.Item>
        <Descriptions.Item label="Đơn vị">{luotKham.TenDonVi}</Descriptions.Item>
        <Descriptions.Item label="Hình thức">
          {LOAI_KHAM[luotKham.LoaiKham]?.text}
          {luotKham.SoGiayChuyen ? ', có chuyển tuyến' : ''}
        </Descriptions.Item>
        <Descriptions.Item label="Bác sĩ">{luotKham.TenBacSi}</Descriptions.Item>
        <Descriptions.Item label="Triệu chứng">{luotKham.TrieuChung || '—'}</Descriptions.Item>
        <Descriptions.Item label="Sinh hiệu">{sinhHieu.join(', ') || '—'}</Descriptions.Item>
        <Descriptions.Item label="Nhóm bệnh">{luotKham.NhomBenh || '—'}</Descriptions.Item>
        <Descriptions.Item label="Chẩn đoán">{luotKham.ChanDoan || '—'}</Descriptions.Item>
      </Descriptions>
      <Typography.Title level={5} style={{ margin: 0 }}>
        Đơn thuốc
      </Typography.Title>
      <DanhSachDon nguon={{ idLk: luotKham.ID_LK }} />
      {user?.vaiTro === 'BAC_SI' && (
        <div>
          <Button onClick={() => navigate(`/kham-benh?lk=${luotKham.ID_LK}`)}>Mở ca khám</Button>
        </div>
      )}
    </Flex>
  );
}
