// Tổng quan chỉ để xem; mỗi việc nằm đúng một trang của đúng vai trò.
import { fireEvent, render, screen } from '@testing-library/react';
import { InPhieu } from '../../pages/phieu-kham/InPhieu';
import type { PhieuKhamChiTiet } from '../../types/schema';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { BaoCaoPage } from '../../pages/BaoCaoPage';
import { DotKhamPage } from '../../pages/dot-kham/DotKhamPage';
import { HocVienPage } from '../../pages/hoc-vien/HocVienPage';
import { PhieuKhamPage } from '../../pages/phieu-kham/PhieuKhamPage';
import { TongQuanPage } from '../../pages/tong-quan/TongQuanPage';
import { ROUTES } from '../../routes';
import type { Role } from '../../types/schema';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(vaiTro: Role, trang: ReactNode, duLieu: Record<string, unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const khop = Object.keys(duLieu).find((k) => url.startsWith(`/api${k}`));
      return json(khop ? duLieu[khop] : []);
    }),
  );
  render(
    <MemoryRouter>
      <AuthCtx.Provider
        value={{
          user: { idNd: 1, hoTen: 'Người dùng', vaiTro, idTd: vaiTro === 'QUAN_Y_TD' ? 1 : null },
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

describe('Tổng quan chỉ để xem', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('quân y tiểu đoàn thấy lịch chờ xác nhận nhưng không xác nhận tại đây', async () => {
    hien('QUAN_Y_TD', <TongQuanPage />, {
      '/lich/cua-toi': [
        {
          ID_LICH: 1,
          TenDot: 'Khám mắt',
          NgayGioKham: '2026-12-20T01:00:00.000Z',
          TrangThaiXacNhan: 'CHO_XAC_NHAN',
        },
      ],
    });
    await screen.findByText('Lịch chờ xác nhận');
    expect(nut(/^Xác nhận$/)).toBeNull();
  });

  it('bác sĩ thấy hàng chờ nhưng không tiếp nhận tại đây', async () => {
    hien('BAC_SI', <TongQuanPage />, {
      '/yeu-cau?': [
        {
          ID_YC: 7,
          ID_HV: 3,
          HoTen: 'Lê Hoàng Long',
          MucDo: 'KHAN',
          TrangThai: 'DA_GUI',
          NgayTao: '2026-12-08T01:00:00.000Z',
        },
      ],
    });
    await screen.findByText('Lê Hoàng Long');
    expect(nut(/Tiếp nhận/)).toBeNull();
    expect(nut(/Khám không qua yêu cầu/)).toBeNull();
  });

  it('bác sĩ khám ở mục Khám bệnh riêng', () => {
    const trang = ROUTES.find((r) => r.path === '/kham-benh');
    expect(trang?.roles).toEqual(['BAC_SI']);
  });
});

describe('Văn thư', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('báo cáo có tab ca đang điều trị nhưng không có cột học viên', async () => {
    hien('VAN_THU', <BaoCaoPage />, {});
    fireEvent.click(await screen.findByRole('tab', { name: 'Đang điều trị' }));
    await screen.findByRole('columnheader', { name: /Nhóm bệnh/ });
    expect(screen.queryByRole('columnheader', { name: /Học viên/ })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Khám định kỳ' })).toBeInTheDocument();
  });

  it('chủ nhiệm vẫn có ca đang điều trị', async () => {
    hien('CHU_NHIEM', <BaoCaoPage />, {});
    await screen.findByRole('tab', { name: 'Đang điều trị' });
  });

  it('trang phiếu khám chỉ để in', async () => {
    hien('VAN_THU', <PhieuKhamPage />, {
      '/phieu-kham': [
        {
          ID_PK: 4,
          ID_HV: 1,
          HoTen: 'Nguyễn Văn An',
          TenDot: 'Đợt 1',
          NgayKham: '2026-06-01',
          LoaiSucKhoe: 1,
          TrangThai: 'DA_DUYET',
        },
      ],
    });
    await screen.findByRole('button', { name: /In phiếu/ });
    expect(screen.getByText('In phiếu khám')).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Trạng thái' })).toBeNull();
  });
});

describe('Văn thư: đủ quyền theo Bảng 4.4', () => {
  afterEach(() => vi.unstubAllGlobals());

  const dot = (ID_DK: number, TrangThai: string) => ({
    ID_DK,
    TenDot: `Đợt ${ID_DK}`,
    LoaiDot: 'DINH_KY',
    NgayBatDau: '2027-02-01',
    NgayKetThuc: '2027-02-05',
    TrangThai,
    SoLich: TrangThai === 'NHAP' ? 0 : 2,
    SoXacNhan: TrangThai === 'NHAP' ? 0 : 1,
  });

  it('đợt khám: nút theo đúng trạng thái và thấy số tiểu đoàn đã xác nhận', async () => {
    hien('VAN_THU', <DotKhamPage />, {
      '/dot-kham': [dot(1, 'NHAP'), dot(2, 'DA_GUI'), dot(3, 'DANG_KHAM')],
    });
    await screen.findByText('Đợt 1');
    expect(screen.getAllByRole('button', { name: /^Sửa$/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Gửi lịch/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Bắt đầu khám/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Đóng đợt/ })).toHaveLength(1);
    expect(screen.getAllByText('1/2')).toHaveLength(2);
  });

  it('mở hồ sơ học viên thì đọc từ máy chủ (có ghi nhật ký) và sửa được', async () => {
    const hv = { ID_HV: 2, HoTen: 'Trần Minh Đức', ID_DV: 7, ID_TD: 1, NgaySinh: '2006-03-02' };
    hien('VAN_THU', <HocVienPage />, {
      '/hoc-vien/2': { ...hv, GioiTinh: 'NAM', SoCCCDChe: '********4374' },
      '/hoc-vien?': [hv],
      '/hoc-vien/dem': { tong: 1 },
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Trần Minh Đức' }));
    await screen.findByText('********4374');
    expect(screen.getByRole('button', { name: /Sửa hồ sơ/ })).toBeInTheDocument();
  });

  it('văn thư không còn phần chuyển tuyến', async () => {
    expect(ROUTES.find((r) => r.path === '/chuyen-tuyen')?.roles).not.toContain('VAN_THU');
    hien('VAN_THU', <TongQuanPage />, {});
    await screen.findByText('Đợt khám theo trạng thái');
    expect(screen.queryByText(/chuyển tuyến/i)).toBeNull();
  });

  it('báo cáo định kỳ có nút in báo cáo tổng hợp', async () => {
    hien('VAN_THU', <BaoCaoPage />, {
      '/dot-kham': [dot(1, 'DA_DONG')],
      '/bao-cao/tong-hop': {
        dot: { TenDot: 'Đợt 1', NgayBatDau: '2027-01-01', NgayKetThuc: '2027-01-02' },
        donVi: [],
        nhomBenh: [],
      },
    });
    await screen.findByRole('button', { name: /In báo cáo tổng hợp/ });
  });
});

describe('Báo cáo khám định kỳ', () => {
  afterEach(() => vi.unstubAllGlobals());

  const dot = (ID_DK: number, TenDot: string, TrangThai: string) => ({
    ID_DK,
    TenDot,
    TrangThai,
    NgayKetThuc: '2027-02-05',
  });
  const soLieu = (TenDonVi: string) => ({
    dot: { TenDot: 'x', NgayBatDau: '2027-01-01', NgayKetThuc: '2027-01-02' },
    donVi: [
      {
        TenTieuDoan: 'Tiểu đoàn 1',
        TenDonVi,
        TongQS: 10,
        DaKham: 4,
        Loai1: 4,
        Loai2: 0,
        Loai3: 0,
        Loai4: 0,
        Loai5: 0,
        Loai6: 0,
      },
    ],
    nhomBenh: [],
  });

  it('chọn đợt khác thì số liệu trên trang đổi theo', async () => {
    hien('VAN_THU', <BaoCaoPage />, {
      '/dot-kham': [dot(1, 'Đợt cũ', 'DA_DONG'), dot(2, 'Đợt đang chạy', 'DANG_KHAM')],
      '/bao-cao/tong-hop?idDk=1': soLieu('Lớp của đợt cũ'),
      '/bao-cao/tong-hop?idDk=2': soLieu('Lớp của đợt mới'),
    });
    await screen.findByText('Tiểu đoàn 1 - Lớp của đợt cũ');
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Đợt khám' }));
    fireEvent.click(await screen.findByTitle('Đợt đang chạy'));
    await screen.findByText('Tiểu đoàn 1 - Lớp của đợt mới');
    expect(screen.queryByText('Tiểu đoàn 1 - Lớp của đợt cũ')).toBeNull();
  });
});

describe('Báo cáo: đợt chọn sẵn', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('là đợt đã đóng có ngày kết thúc muộn nhất, không phụ thuộc thứ tự danh sách', async () => {
    const dot = (ID_DK: number, TenDot: string, NgayKetThuc: string) => ({
      ID_DK,
      TenDot,
      NgayKetThuc,
      TrangThai: 'DA_DONG',
    });
    hien('VAN_THU', <BaoCaoPage />, {
      '/dot-kham': [
        dot(9, 'Đợt nhập sau, khám từ lâu', '2020-01-02'),
        dot(1, 'Đợt mới kết thúc', '2026-06-21'),
      ],
    });
    await screen.findByTitle('Đợt mới kết thúc');
  });
});

describe('Gửi lịch', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('điền sẵn mọi tiểu đoàn vì lịch gửi đồng bộ toàn học viện', async () => {
    hien('VAN_THU', <DotKhamPage />, {
      '/dot-kham': [{ ID_DK: 1, TenDot: 'Đợt nháp', TrangThai: 'NHAP', SoLich: 0 }],
      '/don-vi': [
        { ID_DV: 1, TenDV: 'Tiểu đoàn 1', CapDV: 'TIEU_DOAN', ID_DV_Cha: null },
        { ID_DV: 2, TenDV: 'Tiểu đoàn 2', CapDV: 'TIEU_DOAN', ID_DV_Cha: null },
        { ID_DV: 3, TenDV: 'Đại đội 1', CapDV: 'DAI_DOI', ID_DV_Cha: 1 },
      ],
    });
    const nutGui = await screen.findByRole('button', { name: /Gửi lịch/ });
    await vi.waitFor(() => expect(nutGui).toBeEnabled());
    fireEvent.click(nutGui);
    await screen.findByTitle('Tiểu đoàn 1');
    expect(screen.getByTitle('Tiểu đoàn 2')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Xóa dòng' })).toHaveLength(2);
  });
});

describe('Theo đúng yêu cầu và biểu mẫu của báo cáo', () => {
  afterEach(() => vi.unstubAllGlobals());

  const lop = (TenDaiDoi: string, TenDonVi: string) => ({
    TenTieuDoan: 'Tiểu đoàn 1',
    TenDaiDoi,
    TenDonVi,
    TongQS: 10,
    DaKham: 3,
    Loai1: 3,
    Loai2: 0,
    Loai3: 0,
    Loai4: 0,
    Loai5: 0,
    Loai6: 0,
  });

  it('số liệu khám định kỳ gộp được theo tiểu đoàn, đại đội và lớp', async () => {
    hien('VAN_THU', <BaoCaoPage />, {
      '/dot-kham': [{ ID_DK: 1, TenDot: 'Đợt', TrangThai: 'DA_DONG', NgayKetThuc: '2026-06-21' }],
      '/bao-cao/tong-hop': {
        dot: { TenDot: 'Đợt', NgayBatDau: '2026-06-11', NgayKetThuc: '2026-06-21' },
        donVi: [lop('Đại đội 1', 'Lớp A'), lop('Đại đội 1', 'Lớp B')],
        nhomBenh: [],
      },
    });
    await screen.findByText('Tiểu đoàn 1 - Đại đội 1 - Lớp A');
    fireEvent.click(screen.getByText('Đại đội'));
    await screen.findByText('Tiểu đoàn 1 - Đại đội 1');
    expect(screen.queryByText('Tiểu đoàn 1 - Đại đội 1 - Lớp A')).toBeNull();
    // Gộp hai lớp: quân số 20, đã khám 6
    expect(screen.getByRole('row', { name: /Đại đội 1 20 6/ })).toBeInTheDocument();
  });

  it('phiếu in có đủ mục của mẫu MB02', async () => {
    const phieu = {
      ID_PK: 1,
      TrangThai: 'DA_DUYET',
      LoaiSucKhoe: 2,
      chiTieu: [
        { MaCT: 'MACH', TenCT: 'Mạch', DonViTinh: 'lần/phút', GiaTri: '72' },
        { MaCT: 'HUYET_AP', TenCT: 'Huyết áp', DonViTinh: 'mmHg', GiaTri: '118/76' },
      ],
      chuyenKhoa: [],
    } as unknown as PhieuKhamChiTiet;
    hien('VAN_THU', <InPhieu phieu={phieu} />, {});
    fireEvent.click(screen.getByRole('button', { name: /In phiếu/ }));
    const to = (await screen.findByRole('dialog')).textContent;
    expect(to).toContain('Mạch: 72 lần/phút');
    expect(to).toContain('Huyết áp: 118/76 mmHg');
    expect(to).toContain('[x] Loại II ');
    expect(to).toContain('Khuyến cáo / hạn chế');
    expect(screen.getByRole('columnheader', { name: 'Mã chỉ tiêu' })).toBeInTheDocument();
  });
});
