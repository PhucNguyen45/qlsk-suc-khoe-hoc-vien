import { PrintSheet } from '../components/PrintSheet';
import { formatDate } from '../format';
import type { BaoCaoTongHop } from '../types/schema';

const LOAI = ['I', 'II', 'III', 'IV', 'V', 'VI'];

function MauBaoCao({ soLieu }: { soLieu: BaoCaoTongHop }) {
  const { dot, donVi, nhomBenh } = soLieu;
  const tong = (k: 'TongQS' | 'DaKham' | `Loai${1 | 2 | 3 | 4 | 5 | 6}`) =>
    donVi.reduce((s, r) => s + r[k], 0);
  return (
    <>
      <h2>BÁO CÁO TỔNG HỢP KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ</h2>
      <div>Kính gửi: Chỉ huy ..............................</div>
      <div>
        Đợt khám: {dot.TenDot}. Thời gian: từ {formatDate(dot.NgayBatDau)} đến{' '}
        {formatDate(dot.NgayKetThuc)}
      </div>
      <b>I. TÌNH HÌNH THỰC HIỆN</b>
      <div>
        Số học viên theo kế hoạch: {tong('TongQS')}. Đã khám: {tong('DaKham')}. Chưa khám:{' '}
        {tong('TongQS') - tong('DaKham')}
      </div>
      <div>Lý do chưa khám: ..........................................</div>
      <b>II. PHÂN LOẠI SỨC KHỎE THEO ĐƠN VỊ</b>
      <table>
        <thead>
          <tr>
            <th>Đơn vị</th>
            <th>Tổng QS</th>
            <th>Đã khám</th>
            {LOAI.map((l) => (
              <th key={l}>Loại {l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {donVi.map((r) => (
            <tr key={`${r.TenTieuDoan}-${r.TenDonVi}`}>
              <td>{[r.TenTieuDoan, r.TenDaiDoi, r.TenDonVi].filter(Boolean).join(' - ')}</td>
              <td>{r.TongQS}</td>
              <td>{r.DaKham}</td>
              {([1, 2, 3, 4, 5, 6] as const).map((i) => (
                <td key={i}>{r[`Loai${i}`]}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th>Tổng cộng</th>
            <th>{tong('TongQS')}</th>
            <th>{tong('DaKham')}</th>
            {([1, 2, 3, 4, 5, 6] as const).map((i) => (
              <th key={i}>{tong(`Loai${i}`)}</th>
            ))}
          </tr>
        </tbody>
      </table>
      <b>III. KHÁM BỆNH VÀ CHUYỂN TUYẾN</b>
      <div>
        Số lượt khám bệnh: {soLieu.luotKham}. Số bệnh án nhập viện: {soLieu.benhAn}
      </div>
      <div>
        Số giấy chuyển tuyến: {soLieu.giayChuyen}. Số kết quả tuyến trên đã nhận:{' '}
        {soLieu.ketQuaTuyenTren}
      </div>
      <div>
        Nhóm bệnh thường gặp:{' '}
        {nhomBenh.map((n) => `${n.NhomBenh} (${n.So})`).join(', ') || 'không có'}
      </div>
      <b>IV. ĐÁNH GIÁ VÀ KIẾN NGHỊ</b>
      <div>..........................................................................</div>
      <div className="ky">
        <div>
          <b>Người lập báo cáo</b>
          <br />
          <br />
          <br />
        </div>
        <div>
          <b>Bác sĩ trưởng Bệnh xá</b>
          <br />
          {soLieu.duyet ? `Đã duyệt ngày ${formatDate(soLieu.duyet.ThoiDiem)}` : <br />}
          <br />
          <br />
          {soLieu.duyet?.HoTen}
        </div>
      </div>
    </>
  );
}

/** In báo cáo tổng hợp gửi chỉ huy (mẫu MB10) cho đợt đang xem. */
export function InBaoCao({ soLieu }: { soLieu: BaoCaoTongHop }) {
  return (
    <PrintSheet buttonLabel="In báo cáo tổng hợp" buttonType="primary">
      <MauBaoCao soLieu={soLieu} />
    </PrintSheet>
  );
}
