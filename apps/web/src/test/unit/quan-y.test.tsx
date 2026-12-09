// Quân y tiểu đoàn: theo dõi hạn xử lý, bổ sung khi bị trả lại, biết ai cần theo dõi.
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { HocVienPage } from '../../pages/hoc-vien/HocVienPage';
import { LichPage } from '../../pages/LichPage';
import { QuanYTongQuan } from '../../pages/tong-quan/QuanYTongQuan';
import { YeuCauPage } from '../../pages/yeu-cau/YeuCauPage';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(trang: ReactNode, duLieu: Record<string, unknown>) {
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
          user: { idNd: 5, hoTen: 'Quân y', vaiTro: 'QUAN_Y_TD', idTd: 1 },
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

const yc = (ID_YC: number, TrangThai: string, NgayTao: string) => ({
  ID_YC,
  HoTen: `Học viên ${ID_YC}`,
  TrangThai,
  MucDo: 'KHAN',
  NgayTao,
});

describe('Quân y tiểu đoàn', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('thấy hạn tiếp nhận và yêu cầu đã quá hạn', async () => {
    hien(<YeuCauPage />, { '/yeu-cau': [yc(1, 'DA_GUI', '2020-01-01T00:00:00.000Z')] });
    await screen.findByText('Học viên 1');
    expect(screen.getByRole('columnheader', { name: /Hạn tiếp nhận/ })).toBeInTheDocument();
    expect(screen.getByText('Quá hạn')).toBeInTheDocument();
  });

  it('yêu cầu bị trả lại thì bổ sung rồi gửi lại, không gửi lại y nguyên', async () => {
    hien(<YeuCauPage />, { '/yeu-cau': [yc(2, 'TRA_LAI', '2026-12-08T00:00:00.000Z')] });
    fireEvent.click(await screen.findByRole('button', { name: /Bổ sung và gửi lại/ }));
    expect(await screen.findByLabelText('Nhiệt độ (°C)')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Gửi lại$/ })).toBeNull();
  });

  it('lịch quá hạn xác nhận được đánh dấu', async () => {
    hien(<LichPage />, {
      '/lich/cua-toi': [
        {
          ID_LICH: 1,
          TenDot: 'Đợt',
          TrangThaiXacNhan: 'CHO_XAC_NHAN',
          ThoiHanXacNhan: '2020-01-01',
        },
      ],
    });
    await screen.findByText('Quá hạn');
  });

  it('tổng quan cho biết học viên cần theo dõi', async () => {
    hien(<QuanYTongQuan />, {
      '/yeu-cau/theo-doi': [
        {
          Loai: 'TUYEN_TREN',
          HoTen: 'Ngô Đức Mạnh',
          NoiDung: 'Về từ Bệnh viện Quân y 103',
          LoiDan: 'Miễn huấn luyện 1 tháng',
          Ngay: '2026-12-05T00:00:00.000Z',
        },
      ],
    });
    await screen.findByText('Ngô Đức Mạnh');
    expect(screen.getByText(/Miễn huấn luyện 1 tháng/)).toBeInTheDocument();
  });
});

describe('Bảng học viên của quân y tiểu đoàn', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('không có cột Tiểu đoàn vì mọi dòng đều thuộc tiểu đoàn của mình', async () => {
    hien(<HocVienPage />, {
      '/hoc-vien/dem': { tong: 1 },
      '/hoc-vien': [{ ID_HV: 1, HoTen: 'Nguyễn Văn An', ID_DV: 7, ID_TD: 1 }],
    });
    await screen.findByText('Nguyễn Văn An');
    expect(screen.getByRole('columnheader', { name: /Đơn vị/ })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: /Tiểu đoàn/ })).toBeNull();
  });
});
