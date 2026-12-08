import { PrintSheet } from '../../components/PrintSheet';
import { formatDate } from '../../format';
import { GIOI_TINH } from '../../labels';
import type { PhieuKhamChiTiet } from '../../types/schema';

/** Phiếu khám sức khỏe định kỳ theo mẫu MB02 (M04). Số CCCD không trả qua API nên ghi tay. */
export function InPhieu({ phieu }: { phieu: PhieuKhamChiTiet }) {
  return (
    <PrintSheet buttonLabel="In phiếu" buttonType="primary">
      <h2>PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ</h2>
      <div>
        Số phiếu: {phieu.ID_PK} &nbsp; Đợt khám: {phieu.TenDot} &nbsp; Ngày khám:{' '}
        {formatDate(phieu.NgayKham)}
      </div>
      <div>
        Họ và tên: <b>{phieu.HoTen}</b> &nbsp; Cấp bậc: {phieu.CapBac} &nbsp; Giới tính:{' '}
        {GIOI_TINH[phieu.GioiTinh]?.text}
      </div>
      <div>
        Ngày sinh: {formatDate(phieu.NgaySinh)} &nbsp; Số CCCD: .................. &nbsp; Đơn vị:{' '}
        {phieu.TenDonVi}
      </div>
      <b>I. CHỈ SỐ CƠ BẢN</b>
      <div>
        Chiều cao: {phieu.ChieuCao ?? '........'} cm &nbsp; Cân nặng: {phieu.CanNang ?? '........'}{' '}
        kg
      </div>
      <b>II. CHỈ TIÊU KHÁM</b>
      <table>
        <thead>
          <tr>
            <th>Chỉ tiêu</th>
            <th>Đơn vị tính</th>
            <th>Giá trị</th>
          </tr>
        </thead>
        <tbody>
          {phieu.chiTieu
            .filter((c) => c.GiaTri)
            .map((c) => (
              <tr key={c.MaCT}>
                <td>{c.TenCT}</td>
                <td>{c.DonViTinh}</td>
                <td>{c.GiaTri}</td>
              </tr>
            ))}
        </tbody>
      </table>
      <table>
        <thead>
          <tr>
            <th>Chuyên khoa</th>
            <th>Điểm</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {phieu.chuyenKhoa
            .filter((c) => c.DiemSo)
            .map((c) => (
              <tr key={c.MaCK}>
                <td>{c.TenCK}</td>
                <td>{c.DiemSo}</td>
                <td>{c.LyDo}</td>
              </tr>
            ))}
        </tbody>
      </table>
      <b>III. KẾT LUẬN VÀ PHÂN LOẠI</b>
      <div>Kết luận: {phieu.KetLuan}</div>
      <div>Phân loại sức khỏe: Loại {phieu.LoaiSucKhoe}</div>
      <div className="ky">
        <div>
          <b>Bác sĩ khám</b>
          <br />
          <br />
          <br />
          {phieu.TenBacSi}
        </div>
        <div>
          <b>Người duyệt</b>
          <br />
          Ngày {formatDate(phieu.NgayDuyet)}
          <br />
          <br />
          {phieu.TenNguoiDuyet}
        </div>
      </div>
    </PrintSheet>
  );
}
