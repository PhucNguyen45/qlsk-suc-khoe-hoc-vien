import { Alert, Descriptions, Drawer } from 'antd';
import { formatDate } from '../../format';
import { GIOI_TINH } from '../../labels';
import type { HocVienRow } from '../../types/schema';

export function ChiTietHocVien(props: {
  hocVien: HocVienRow | null;
  tenDonVi: (id: number) => string | number;
  onClose: () => void;
}) {
  const hv = props.hocVien;
  return (
    <Drawer title={hv?.HoTen} open={hv !== null} onClose={props.onClose} size={460}>
      {hv && (
        <>
          {hv.DiUng && hv.DiUng !== 'Không' && (
            <Alert
              type="error"
              title={`Dị ứng: ${hv.DiUng}`}
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Mã học viên">{hv.ID_HV}</Descriptions.Item>
            <Descriptions.Item label="Đơn vị">{props.tenDonVi(hv.ID_DV)}</Descriptions.Item>
            <Descriptions.Item label="Tiểu đoàn">{props.tenDonVi(hv.ID_TD)}</Descriptions.Item>
            {/* Quân y tiểu đoàn không nhận các trường dưới đây từ máy chủ */}
            {hv.NgaySinh && (
              <>
                <Descriptions.Item label="Ngày sinh">{formatDate(hv.NgaySinh)}</Descriptions.Item>
                <Descriptions.Item label="Giới tính">
                  {hv.GioiTinh && GIOI_TINH[hv.GioiTinh].text}
                </Descriptions.Item>
                <Descriptions.Item label="Cấp bậc">{hv.CapBac || '—'}</Descriptions.Item>
                <Descriptions.Item label="Số BHYT">{hv.SoBHYT || '—'}</Descriptions.Item>
                <Descriptions.Item label="Điện thoại">{hv.SDT || '—'}</Descriptions.Item>
                <Descriptions.Item label="Dị ứng">{hv.DiUng}</Descriptions.Item>
              </>
            )}
          </Descriptions>
        </>
      )}
    </Drawer>
  );
}
