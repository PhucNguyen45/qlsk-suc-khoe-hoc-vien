// Bác sĩ: mỗi việc một chỗ, khám theo đúng quy trình của báo cáo.
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp, Form } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { BenhAnPage } from '../../pages/benh-an/BenhAnPage';
import { CanhBaoPage } from '../../pages/CanhBaoPage';
import { huyetApCao } from '../../pages/phieu-kham/huyetApCao';
import { BacSiTongQuan } from '../../pages/tong-quan/BacSiTongQuan';
import { ChuyenTuyenPage } from '../../pages/chuyen-tuyen/ChuyenTuyenPage';
import { DanhSachDon } from '../../pages/luot-kham/DanhSachDon';
import { KhamBenhPage } from '../../pages/kham-benh/KhamBenhPage';
import { ThongTinLuotKham } from '../../pages/luot-kham/ThongTinLuotKham';
import { PhieuChiTietPage } from '../../pages/phieu-kham/PhieuChiTietPage';
import { NhapKetQua } from '../../pages/phieu-kham/NhapKetQua';
import { TruongYeuCau } from '../../pages/yeu-cau/TruongYeuCau';
import type { LuotKham, PhieuKhamChiTiet } from '../../types/schema';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(trang: ReactNode, duLieu: Record<string, unknown>, duongDan = '/') {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const khop = Object.keys(duLieu).find((k) => url.startsWith(`/api${k}`));
      return json(khop ? duLieu[khop] : []);
    }),
  );
  render(
    <MemoryRouter initialEntries={[duongDan]}>
      <AuthCtx.Provider
        value={{
          user: { idNd: 2, hoTen: 'Bác sĩ', vaiTro: 'BAC_SI', idTd: null },
          isLoading: false,
          login: async () => {},
          logout: async () => {},
        }}
      >
        <AntApp>
          <QueryClientProvider client={new QueryClient()}>{trang}</QueryClientProvider>
        </AntApp>
      </AuthCtx.Provider>
    </MemoryRouter>,
  );
}

const nut = (ten: RegExp) => screen.queryByRole('button', { name: ten });
const yc = {
  ID_YC: 7,
  ID_HV: 3,
  HoTen: 'Lê Hoàng Long',
  MucDo: 'THUONG',
  TrangThai: 'DANG_KHAM',
  NgayTao: '2026-12-08T01:00:00.000Z',
};
const luot = {
  ID_LK: 9,
  ID_HV: 3,
  HoTen: 'Lê Hoàng Long',
  LoaiKham: 'NGOAI_TRU',
  ChanDoan: 'Viêm họng',
  ThoiDiem: '2026-12-08T02:00:00.000Z',
};
const ca = {
  '/yeu-cau?': [yc],
  '/yeu-cau/7': { ...yc, TrieuChung: 'Sốt', lichSu: [] },
  '/luot-kham': [luot],
  '/hoc-vien/3/tien-su': {
    luotKham: [{ ID_LK: 1, ThoiDiem: '2026-06-01T01:00:00.000Z', ChanDoan: 'Viêm phế quản cũ' }],
    benhAn: [],
    phieu: null,
  },
  '/hoc-vien/3': { ID_HV: 3, DiUng: 'Không' },
};

describe('Khám theo quy trình', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('thấy tiền sử bệnh ngay trong ca đang khám', async () => {
    hien(<KhamBenhPage />, ca);
    await screen.findByText(/Viêm phế quản cũ/);
  });

  it('xử trí rẽ ba hướng, mỗi hướng chỉ hiện việc của nó', async () => {
    hien(<KhamBenhPage />, ca);
    await screen.findByRole('button', { name: /Kê đơn/ });
    expect(nut(/Lập bệnh án/)).toBeNull();
    expect(nut(/Chuyển tuyến/)).toBeNull();

    fireEvent.click(screen.getByText('Nhập viện'));
    await screen.findByRole('button', { name: /Lập bệnh án/ });
    expect(nut(/Kê đơn/)).toBeNull();

    fireEvent.click(screen.getByText('Chuyển tuyến'));
    await screen.findByRole('button', { name: /Chuyển tuyến/ });
    expect(nut(/Lập bệnh án/)).toBeNull();
    expect(screen.queryByRole('checkbox', { name: 'Cần chuyển tuyến' })).toBeNull();
  });

  it('đã có giấy chuyển tuyến thì hiện trạng thái duyệt, không lập thêm', async () => {
    hien(<KhamBenhPage />, {
      ...ca,
      '/chuyen-tuyen?idLk=9': [
        { ID_GCT: 1, SoGiay: 'CT-2026-9', TrangThai: 'CHO_DUYET', NoiChuyenDen: 'Viện 103' },
      ],
    });
    await screen.findByText(/CT-2026-9/);
    expect(screen.getByText('Chờ duyệt')).toBeInTheDocument();
    expect(nut(/Chuyển tuyến/)).toBeNull();
  });

  it('mở lại lượt khám không qua yêu cầu: xử trí được, không có phần trả tiểu đoàn', async () => {
    hien(<KhamBenhPage />, ca, '/kham-benh?lk=9');
    await screen.findByRole('button', { name: /Kê đơn/ });
    expect(nut(/Gửi về tiểu đoàn/)).toBeNull();
  });
});

describe('Không trùng việc giữa các trang', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sổ khám chỉ để tra cứu, muốn làm tiếp thì mở ca khám', async () => {
    hien(<ThongTinLuotKham luotKham={luot as LuotKham} />, {});
    await screen.findByRole('button', { name: /Mở ca khám/ });
    expect(nut(/Kê đơn/)).toBeNull();
    expect(nut(/Lập bệnh án/)).toBeNull();
  });

  it('bệnh án chỉ lập từ ca khám; giấy chuyển tuyến bác sĩ lập được cả ở trang riêng', async () => {
    hien(<BenhAnPage />, {});
    await screen.findByText('Không có bệnh án');
    expect(nut(/Bệnh án mới/)).toBeNull();
    hien(<ChuyenTuyenPage />, {});
    await screen.findByText('Chưa có giấy chuyển tuyến');
    expect(nut(/Lập giấy/)).not.toBeNull();
  });
});

describe('In đơn thuốc', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('bác sĩ in được đơn theo mẫu MB07', async () => {
    hien(<DanhSachDon nguon={{ idLk: 9 }} />, {
      '/don-thuoc': [
        {
          ID_DT: 12,
          ID_LK: 9,
          ID_BA: null,
          NgayKe: '2026-12-08T02:00:00.000Z',
          HoTen: 'Lê Hoàng Long',
          CapBac: 'Binh nhất',
          TenDonVi: 'Lớp CNTT1',
          ChanDoan: 'Viêm họng cấp',
          DiUng: 'Penicillin',
          GhiChu: 'Uống nhiều nước',
          TenBacSi: 'Lê Quốc Bảo',
          thuoc: [
            {
              STT: 1,
              TenThuoc: 'Paracetamol',
              HamLuong: '500mg',
              LieuDung: '1 viên x 3 lần/ngày',
              DuongDung: 'Uống',
              SoNgayDung: 3,
            },
          ],
        },
      ],
    });
    fireEvent.click(await screen.findByRole('button', { name: /In đơn/ }));
    const to = (await screen.findByRole('dialog')).textContent;
    for (const chu of [
      'ĐƠN THUỐC',
      'Số: 12',
      'Lê Hoàng Long',
      'Lớp CNTT1',
      'Chẩn đoán: Viêm họng cấp',
      'Dị ứng: Penicillin',
      'Lượt khám số: 9',
      'Paracetamol',
      '1 viên x 3 lần/ngày',
      'Lời dặn: Uống nhiều nước',
      'Bác sĩ kê đơn',
    ]) {
      expect(to).toContain(chu);
    }
  });
});

const canhBao = {
  cumBenh: [{ TenTieuDoan: 'Tiểu đoàn 1', NhomBenh: 'Tiêu hóa', SoCa: 5 }],
  quaHan: [
    { ID_YC: 7, HoTen: 'Lê Hoàng Long', TenTieuDoan: 'Tiểu đoàn 1', MucDo: 'THUONG', SoGio: 30 },
  ],
  chiSo: [{ ID_HV: 3, HoTen: 'Đinh Văn Hải', TenTieuDoan: 'Tiểu đoàn 1', ID_PK: 2, BMI: 26.1 }],
  tienDo: [{ ID_DK: 1, ID_TD: 1, TenDot: 'Đợt', TenTieuDoan: 'Tiểu đoàn 1', DaKham: 1, DuKien: 9 }],
};

describe('Cảnh báo của bác sĩ', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('chỉ gồm việc bác sĩ quyết định, không có tiến độ đợt khám', async () => {
    hien(<CanhBaoPage />, { '/canh-bao': canhBao });
    await screen.findByText(/Yêu cầu khám quá hạn/);
    expect(screen.queryByText(/Tiến độ đợt khám/)).toBeNull();
  });

  it('từ cảnh báo mở được ca khám; không mở tiền sử người không đang khám', async () => {
    hien(<CanhBaoPage />, { '/canh-bao': canhBao });
    const moCa = await screen.findByRole('link', { name: 'Mở ca khám' });
    expect(moCa).toHaveAttribute('href', '/kham-benh?yc=7');
    expect(nut(/Xem tiền sử/)).toBeNull();
  });

  it('đường dẫn từ cảnh báo mở đúng ca, không phải ca đầu danh sách', async () => {
    const khac = { ...yc, ID_YC: 8, HoTen: 'Người đứng đầu', TrangThai: 'DA_GUI' };
    hien(<KhamBenhPage />, { ...ca, '/yeu-cau?': [khac, yc] }, '/kham-benh?yc=7');
    await screen.findByRole('button', { name: /Kê đơn/ });
  });

  it('tổng quan báo nhóm bệnh đang tăng ở một tiểu đoàn', async () => {
    hien(<BacSiTongQuan />, { '/canh-bao': canhBao });
    await screen.findByText(/5 học viên mắc "Tiêu hóa"/);
  });
});

describe('Nhập phiếu khám', () => {
  it('đánh dấu huyết áp từ 140/90', () => {
    expect(huyetApCao('150/95')).toBe(true);
    expect(huyetApCao('138/92')).toBe(true);
    expect(huyetApCao('120/80')).toBe(false);
    expect(huyetApCao('chưa đo')).toBe(false);
  });
});

describe('Nhóm bệnh là danh sách chọn', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('mở ra có sẵn các nhóm để chọn, không phải ô gõ tự do', async () => {
    hien(<KhamBenhPage />, { ...ca, '/luot-kham': [] });
    const o = await screen.findByRole('combobox', { name: 'Nhóm bệnh' });
    fireEvent.mouseDown(o);
    expect(await screen.findByTitle('Hô hấp')).toBeInTheDocument();
    // Danh sách ảo của antd chỉ dựng các mục đầu
    expect(screen.getByTitle('Tiêu hóa')).toBeInTheDocument();
    expect(o).toHaveAttribute('readonly');
  });
});

describe('Lời dặn gửi tiểu đoàn', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lấy sẵn lời dặn đã ghi trên đơn thuốc để không bị bỏ sót', async () => {
    hien(<KhamBenhPage />, {
      ...ca,
      '/don-thuoc': [{ ID_DT: 1, GhiChu: 'Uống đều, không ngắt thuốc', thuoc: [] }],
    });
    const o = await screen.findByLabelText('Lời dặn gửi tiểu đoàn');
    await vi.waitFor(() => expect(o).toHaveValue('Uống đều, không ngắt thuốc'));
  });
});

describe('Phiếu khám đã duyệt', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('bác sĩ chỉ xem, không có nút sửa', async () => {
    hien(
      <Routes>
        <Route path="/phieu-kham/:id" element={<PhieuChiTietPage />} />
      </Routes>,
      {
        '/phieu-kham/4': {
          ID_PK: 4,
          HoTen: 'Nguyễn Văn An',
          TrangThai: 'DA_DUYET',
          LoaiSucKhoe: 1,
          chiTieu: [],
          chuyenKhoa: [],
        },
      },
      '/phieu-kham/4',
    );
    await screen.findByText(/Nguyễn Văn An · Phiếu 4/);
    expect(nut(/Sửa phiếu/)).toBeNull();
  });
});

describe('Ô chọn chưa có giá trị', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('gửi duyệt phiếu chưa chấm điểm: không loại nào trông như đã chọn, bấm Loại 1 là ăn', async () => {
    const phieu = {
      ID_PK: 4,
      HoTen: 'Nguyễn Văn An',
      TrangThai: 'DANG_KHAM',
      NgayKham: '2026-12-08',
      chiTieu: [{ MaCT: 'MACH', TenCT: 'Mạch' }],
      chuyenKhoa: [{ MaCK: 'MAT', TenCK: 'Mắt' }],
    };
    hien(<NhapKetQua phieu={phieu as unknown as PhieuKhamChiTiet} />, {});
    fireEvent.click(screen.getByRole('button', { name: /Gửi duyệt/ }));
    const loai1 = await screen.findByRole('radio', { name: 'Loại 1' }, { timeout: 10000 });
    expect(loai1).not.toBeChecked();
    fireEvent.click(loai1);
    expect(loai1).toBeChecked();
  }, 40000);

  it('bổ sung yêu cầu: mức độ để trống thì không mức nào trông như đã chọn', () => {
    hien(
      <Form>
        <TruongYeuCau boSung />
      </Form>,
      {},
    );
    for (const o of screen.getAllByRole('radio')) expect(o).not.toBeChecked();
  });
});
