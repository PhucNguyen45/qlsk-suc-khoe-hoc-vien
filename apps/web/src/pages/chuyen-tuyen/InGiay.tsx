import { PrintSheet } from '../../components/PrintSheet';
import { formatDate } from '../../format';
import type { GiayChuyen } from '../../types/schema';

/** Giấy chuyển tuyến theo mẫu MB08. */
export function InGiay({ giay }: { giay: GiayChuyen }) {
  return (
    <PrintSheet buttonLabel="In" buttonType="link">
      <div>Số giấy: {giay.SoGiay}</div>
      <div style={{ textAlign: 'right' }}>Ngày {formatDate(giay.NgayViet)}</div>
      <h2>GIẤY CHUYỂN TUYẾN</h2>
      <div>
        Kính gửi: <b>{giay.NoiChuyenDen}</b>
      </div>
      <div>
        Họ và tên: <b>{giay.HoTen}</b> &nbsp; Cấp bậc: {giay.CapBac} &nbsp; Đơn vị: {giay.TenDonVi}
      </div>
      <div>
        Ngày sinh: {formatDate(giay.NgaySinh)} &nbsp; Số BHYT: {giay.SoBHYT} &nbsp; Số CCCD:{' '}
        {giay.SoCCCDChe}
      </div>
      <div>{giay.ID_BA ? `Bệnh án số: ${giay.ID_BA}` : `Lượt khám số: ${giay.ID_LK}`}</div>
      <div>
        Chẩn đoán:{' '}
        {giay.ChanDoan || '..............................................................'}
      </div>
      {/* Hai mục còn để chấm là phần bác sĩ ghi tay trên mẫu */}
      <div>Đã điều trị, xử trí tại Bệnh xá: ........................................</div>
      <div>Lý do chuyển tuyến: {giay.LyDoChuyen}</div>
      <div>Tình trạng hiện tại: {giay.TinhTrangHienTai}</div>
      <div>Phương tiện: {giay.PhuongTien}</div>
      <div>Người đi kèm: ..............................</div>
      <div className="ky">
        <div>
          <b>Bác sĩ đề nghị</b>
          <br />
          <br />
          <br />
          {giay.TenBacSiDeNghi}
        </div>
        <div>
          <b>Chủ nhiệm quân y</b>
          <br />
          <br />
          <br />
          {giay.TenNguoiDuyet}
        </div>
      </div>
    </PrintSheet>
  );
}
