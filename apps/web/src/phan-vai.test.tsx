// Tổng quan chỉ để xem; mỗi việc nằm đúng một trang của đúng vai trò.
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from './auth/useAuth';
import { BaoCaoPage } from './pages/BaoCaoPage';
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

  it('báo cáo không có danh sách ca đang điều trị', async () => {
    hien('VAN_THU', <BaoCaoPage />, {});
    await screen.findByRole('tab', { name: 'Khám định kỳ' });
    expect(screen.getByRole('tab', { name: 'Khám bệnh' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Đang điều trị' })).toBeNull();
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
