import { Alert, Descriptions, Drawer, Flex, Result, Skeleton } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../auth/useAuth';
import { formatDate } from '../../format';
import { GIOI_TINH } from '../../labels';
import type { HocVienRow } from '../../types/schema';
import { TienSu } from '../kham-benh/TienSu';
import { SuaHocVien } from './CreateHocVien';
import { KetQuaDonVi } from './KetQuaDonVi';

export function ChiTietHocVien(props: {
  hocVien: HocVienRow | null;
  tenDonVi: (id: number) => string | number;
  onClose: () => void;
}) {
  const chon = props.hocVien;
  return (
    <Drawer title={chon?.HoTen} open={chon !== null} onClose={props.onClose} size={560}>
      {chon && <HoSo idHv={chon.ID_HV} tenDonVi={props.tenDonVi} />}
    </Drawer>
  );
}

// Đọc lại từ máy chủ mỗi lần mở, để lượt xem hồ sơ được ghi nhật ký
function HoSo({ idHv, tenDonVi }: { idHv: number; tenDonVi: (id: number) => string | number }) {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ['hoc-vien', idHv],
    queryFn: () => api<HocVienRow>(`/hoc-vien/${idHv}`),
    gcTime: 0,
  });
  if (q.isLoading) return <Skeleton active />;
  const hv = q.data;
  if (!hv) return <Result status="error" title={q.error?.message} />;
  return (
    <Flex vertical gap={16}>
      {hv.DiUng && hv.DiUng !== 'Không' && (
        <Alert type="error" title={`Dị ứng: ${hv.DiUng}`} showIcon />
      )}
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Mã học viên">{hv.ID_HV}</Descriptions.Item>
        <Descriptions.Item label="Đơn vị">{tenDonVi(hv.ID_DV)}</Descriptions.Item>
        <Descriptions.Item label="Tiểu đoàn">{tenDonVi(hv.ID_TD)}</Descriptions.Item>
        {/* Quân y tiểu đoàn không nhận các trường dưới đây từ máy chủ */}
        {hv.NgaySinh && (
          <>
            <Descriptions.Item label="Ngày sinh">{formatDate(hv.NgaySinh)}</Descriptions.Item>
            <Descriptions.Item label="Giới tính">
              {hv.GioiTinh && GIOI_TINH[hv.GioiTinh].text}
            </Descriptions.Item>
            <Descriptions.Item label="Cấp bậc">{hv.CapBac || '—'}</Descriptions.Item>
            <Descriptions.Item label="Số CCCD">{hv.SoCCCDChe || '—'}</Descriptions.Item>
            <Descriptions.Item label="Số BHYT">{hv.SoBHYT || '—'}</Descriptions.Item>
            <Descriptions.Item label="Điện thoại">{hv.SDT || '—'}</Descriptions.Item>
            <Descriptions.Item label="Dị ứng">{hv.DiUng}</Descriptions.Item>
          </>
        )}
      </Descriptions>
      {user?.vaiTro === 'CHU_NHIEM' && <TienSu idHv={idHv} dayDu />}
      {user?.vaiTro === 'QUAN_Y_TD' && <KetQuaDonVi idHv={idHv} />}
      {user?.vaiTro === 'VAN_THU' && (
        <div>
          <SuaHocVien hocVien={hv} />
        </div>
      )}
    </Flex>
  );
}
