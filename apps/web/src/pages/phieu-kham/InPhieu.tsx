import { PrintSheet } from '../../components/PrintSheet';
import { formatDate } from '../../format';
import { GIOI_TINH } from '../../labels';
import type { PhieuKhamChiTiet } from '../../types/schema';

const LA_MA = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** Phiếu khám sức khỏe định kỳ theo mẫu MB02 (M04). Số CCCD chỉ in 4 số cuối. */
export function InPhieu({ phieu }: { phieu: PhieuKhamChiTiet }) {
  // Mạch và huyết áp thuộc mục I của mẫu, dù lưu trong bảng chỉ tiêu
  const giaTri = (ma: string) => {
    const c = phieu.chiTieu.find((x) => x.MaCT === ma);
    return c?.GiaTri ? `${c.GiaTri} ${c.DonViTinh ?? ''}`.trim() : '........';
  };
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
        Ngày sinh: {formatDate(phieu.NgaySinh)} &nbsp; Số CCCD: {phieu.SoCCCDChe} &nbsp; Đơn vị:{' '}
        {phieu.TenDonVi}
      </div>
      <b>I. CHỈ SỐ CƠ BẢN</b>
      <div>
        Chiều cao: {phieu.ChieuCao ?? '........'} cm &nbsp; Cân nặng: {phieu.CanNang ?? '........'}{' '}
        kg
      </div>
      <div>
        Mạch: {giaTri('MACH')} &nbsp; Huyết áp: {giaTri('HUYET_AP')}
      </div>
      <b>II. CHỈ TIÊU KHÁM</b>
      <table>
        <thead>
          <tr>
            <th>STT</th>
            <th>Mã chỉ tiêu</th>
            <th>Tên chỉ tiêu</th>
            <th>Đơn vị tính</th>
            <th>Giá trị</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {phieu.chiTieu
            .filter((c) => c.GiaTri)
            .map((c, i) => (
              <tr key={c.MaCT}>
                <td>{i + 1}</td>
                <td>{c.MaCT}</td>
                <td>{c.TenCT}</td>
                <td>{c.DonViTinh}</td>
                <td>{c.GiaTri}</td>
                <td />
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
      <div>
        Phân loại sức khỏe:{' '}
        {LA_MA.map((l, i) => `[${phieu.LoaiSucKhoe === i + 1 ? 'x' : ' '}] Loại ${l} `).join(' ')}
      </div>
      <div>Khuyến cáo / hạn chế: ..............................................</div>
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
