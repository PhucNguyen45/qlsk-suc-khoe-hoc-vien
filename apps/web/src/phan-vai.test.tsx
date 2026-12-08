// Tổng quan chỉ để xem; mỗi việc nằm đúng một trang của đúng vai trò.
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from './auth/useAuth';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { ChuyenTuyenPage } from './pages/chuyen-tuyen/ChuyenTuyenPage';
import { DotKhamPage } from './pages/dot-kham/DotKhamPage';
import { HocVienPage } from './pages/hoc-vien/HocVienPage';
import { PhieuKhamPage } from './pages/phieu-kham/PhieuKhamPage';
import { TongQuanPage } from './pages/tong-quan/TongQuanPage';
import { ROUTES } from './routes';
import type { Role } from './types/schema';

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
    await screen.findByText('Khám mắt');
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

  it('giấy chờ duyệt: văn thư sửa và hủy được', async () => {
    hien('VAN_THU', <ChuyenTuyenPage />, {
      '/chuyen-tuyen': [{ ID_GCT: 1, SoGiay: 'CT-1', HoTen: 'A', TrangThai: 'CHO_DUYET' }],
    });
    await screen.findByText('CT-1');
    expect(screen.getByRole('button', { name: /^Sửa$/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hủy giấy/ })).toBeInTheDocument();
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

  const dot = (ID_DK: number, TenDot: string, TrangThai: string) => ({ ID_DK, TenDot, TrangThai });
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
