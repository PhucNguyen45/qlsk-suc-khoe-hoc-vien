import { PrintSheet } from '../../components/PrintSheet';
import { formatDate } from '../../format';
import type { DonThuoc } from '../../types/schema';

/** Đơn thuốc theo mẫu MB07, giao cho người bệnh mang đi lĩnh thuốc. */
export function InDon({ don }: { don: DonThuoc }) {
  return (
    <PrintSheet buttonLabel="In đơn" buttonType="link">
      <div>HỌC VIỆN KỸ THUẬT QUÂN SỰ - BỆNH XÁ</div>
      <h2>ĐƠN THUỐC</h2>
      <div style={{ textAlign: 'right' }}>Số: {don.ID_DT}</div>
      <div>
        Họ và tên: <b>{don.HoTen}</b> &nbsp; Cấp bậc: {don.CapBac} &nbsp; Đơn vị: {don.TenDonVi}
      </div>
      <div>Chẩn đoán: {don.ChanDoan}</div>
      {don.DiUng && don.DiUng !== 'Không' && (
        <div>
          <b>Dị ứng: {don.DiUng}</b>
        </div>
      )}
      <div>{don.ID_BA ? `Bệnh án số: ${don.ID_BA}` : `Lượt khám số: ${don.ID_LK}`}</div>
      <div>Ngày kê đơn: {formatDate(don.NgayKe)}</div>
      <table>
        <thead>
          <tr>
            <th>STT</th>
            <th>Tên thuốc</th>
            <th>Hàm lượng</th>
            <th>Liều dùng</th>
            <th>Đường dùng</th>
            <th>Số ngày dùng</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {don.thuoc.map((t) => (
            <tr key={t.STT}>
              <td>{t.STT}</td>
              <td>{t.TenThuoc}</td>
              <td>{t.HamLuong}</td>
              <td>{t.LieuDung}</td>
              <td>{t.DuongDung}</td>
              <td>{t.SoNgayDung}</td>
              <td />
            </tr>
          ))}
        </tbody>
      </table>
      <div>Lời dặn: {don.GhiChu}</div>
      <div className="ky">
        <div />
        <div>
          <b>Bác sĩ kê đơn</b>
          <br />
          <br />
          <br />
          {don.TenBacSi}
        </div>
      </div>
    </PrintSheet>
  );
}
