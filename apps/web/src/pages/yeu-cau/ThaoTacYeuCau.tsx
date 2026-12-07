import { Button, Space } from 'antd';
import type { TrangThaiYeuCau, VTdYeuCau } from '../../types/schema';
import { ChuyenKemLyDo } from './ChuyenKemLyDo';
import { TraKetQua } from './TraKetQua';
import { useDoiTrangThai } from './useDoiTrangThai';

function ChuyenNgay(props: { idYc: number; trangThaiMoi: TrangThaiYeuCau; label: string }) {
  const mut = useDoiTrangThai();
  return (
    <Button
      type="link"
      loading={mut.isPending}
      onClick={() => mut.mutate({ idYc: props.idYc, trangThaiMoi: props.trangThaiMoi })}
    >
      {props.label}
    </Button>
  );
}

/**
 * Chỉ hiện thao tác hợp lệ theo CHUYEN_TRANG_THAI_YC và vai trò trong
 * usp_CapNhatTrangThaiYeuCau. Máy chủ và CSDL vẫn kiểm tra lại.
 * onXem: mở ngăn chi tiết để xem kết quả.
 */
export function ThaoTacYeuCau(props: { yeuCau: VTdYeuCau; quanYTd: boolean; onXem?: () => void }) {
  const { quanYTd } = props;
  const { ID_YC: idYc, TrangThai: tt } = props.yeuCau;
  return (
    <Space size={0} wrap>
      {tt === 'DA_CO_KET_QUA' && props.onXem && (
        <Button type="link" onClick={props.onXem}>
          Xem kết quả
        </Button>
      )}
      {quanYTd && tt === 'TRA_LAI' && (
        <ChuyenNgay idYc={idYc} trangThaiMoi="DA_GUI" label="Gửi lại" />
      )}
      {quanYTd && (tt === 'DA_GUI' || tt === 'TRA_LAI') && (
        <ChuyenKemLyDo idYc={idYc} trangThaiMoi="DA_HUY" label="Hủy" />
      )}
      {!quanYTd && tt === 'DA_GUI' && (
        <ChuyenNgay idYc={idYc} trangThaiMoi="DA_TIEP_NHAN" label="Tiếp nhận" />
      )}
      {!quanYTd && tt === 'DA_TIEP_NHAN' && (
        <ChuyenNgay idYc={idYc} trangThaiMoi="DANG_KHAM" label="Bắt đầu khám" />
      )}
      {!quanYTd && (tt === 'DA_GUI' || tt === 'DA_TIEP_NHAN') && (
        <ChuyenKemLyDo idYc={idYc} trangThaiMoi="TRA_LAI" label="Trả lại" />
      )}
      {!quanYTd && tt === 'DANG_KHAM' && <TraKetQua idYc={idYc} />}
    </Space>
  );
}
