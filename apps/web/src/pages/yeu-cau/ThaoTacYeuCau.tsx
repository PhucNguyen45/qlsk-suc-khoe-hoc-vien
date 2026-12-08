import { Button, Space } from 'antd';
import type { VTdYeuCau } from '../../types/schema';
import { BoSungYeuCau } from './BoSungYeuCau';
import { ChuyenKemLyDo } from './ChuyenKemLyDo';

/**
 * Thao tác của quân y tiểu đoàn trên yêu cầu (bác sĩ làm ở màn Khám bệnh).
 * Chỉ hiện việc hợp lệ theo trạng thái; máy chủ và CSDL vẫn kiểm tra lại.
 * onXem: mở ngăn chi tiết để xem kết quả.
 */
export function ThaoTacYeuCau(props: { yeuCau: VTdYeuCau; onXem?: () => void }) {
  const { ID_YC: idYc, TrangThai: tt } = props.yeuCau;
  return (
    <Space size={0} wrap>
      {tt === 'DA_CO_KET_QUA' && props.onXem && (
        <Button type="link" onClick={props.onXem}>
          Xem kết quả
        </Button>
      )}
      {tt === 'TRA_LAI' && <BoSungYeuCau yeuCau={props.yeuCau} />}
      {(tt === 'DA_GUI' || tt === 'TRA_LAI') && (
        <ChuyenKemLyDo idYc={idYc} trangThaiMoi="DA_HUY" label="Hủy" />
      )}
    </Space>
  );
}
