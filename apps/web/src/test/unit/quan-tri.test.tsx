// Quản trị quản lý đơn vị; văn thư xóa đợt nháp.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { DonViPage } from '../../pages/don-vi/DonViPage';
import { DotKhamPage } from '../../pages/dot-kham/DotKhamPage';
import type { Role } from '../../types/schema';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(trang: ReactNode, vaiTro: Role, duLieu: Record<string, unknown>) {
  const goi = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') return json({});
    const khop = Object.keys(duLieu).find((k) => url.startsWith(`/api${k}`));
    return json(khop ? duLieu[khop] : []);
  });
  vi.stubGlobal('fetch', goi);
  render(
    <MemoryRouter>
      <AuthCtx.Provider
        value={{
          user: { idNd: 1, hoTen: 'Người dùng', vaiTro, idTd: null },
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
  return goi;
}

const dv = (ID_DV: number, TenDV: string, CapDV: string, ID_DV_Cha: number | null) => ({
  ID_DV,
  TenDV,
  CapDV,
  ID_DV_Cha,
});
const DU_LIEU = {
  '/don-vi': [
    dv(1, 'Tiểu đoàn 1', 'TIEU_DOAN', null),
    dv(2, 'Tiểu đoàn 9', 'TIEU_DOAN', null),
    dv(3, 'Đại đội 1', 'DAI_DOI', 1),
    dv(4, 'Lớp CNTT1', 'LOP', 3),
  ],
  '/tai-khoan': [
    { ID_ND: 5, HoTen: 'Hoàng Văn Yên', VaiTro: 'QUAN_Y_TD', ID_TD: 1, TrangThai: 'HOAT_DONG' },
    { ID_ND: 6, HoTen: 'Người Đã Khóa', VaiTro: 'QUAN_Y_TD', ID_TD: 2, TrangThai: 'KHOA' },
  ],
};

const dong = async (ten: string) => (await screen.findByText(ten)).closest('tr')!;

describe('Quản lý đơn vị', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('hiện cây đơn vị, báo tiểu đoàn chưa có quân y đang hoạt động', async () => {
    hien(<DonViPage />, 'QUAN_TRI', DU_LIEU);
    expect(await screen.findByText('Lớp CNTT1')).toBeInTheDocument();
    await waitFor(async () =>
      expect(within(await dong('Tiểu đoàn 1')).getByText('Hoàng Văn Yên')).toBeInTheDocument(),
    );
    expect(within(await dong('Tiểu đoàn 9')).getByText('Chưa có quân y')).toBeInTheDocument();
    // Mỗi cấp chỉ thêm được cấp ngay dưới
    expect(
      within(await dong('Tiểu đoàn 1')).getByRole('button', { name: 'Thêm đại đội' }),
    ).toBeInTheDocument();
    expect(
      within(await dong('Đại đội 1')).getByRole('button', { name: 'Thêm lớp' }),
    ).toBeInTheDocument();
    expect(within(await dong('Lớp CNTT1')).queryByRole('button', { name: /Thêm/ })).toBeNull();
  });

  it('thêm lớp gửi đúng cấp và đơn vị cha', async () => {
    const goi = hien(<DonViPage />, 'QUAN_TRI', DU_LIEU);
    fireEvent.click(within(await dong('Đại đội 1')).getByRole('button', { name: 'Thêm lớp' }));
    fireEvent.change(await screen.findByLabelText('Tên lớp'), { target: { value: 'Lớp mới' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
    await waitFor(() => {
      const post = goi.mock.calls.find(([, init]) => init?.method === 'POST');
      expect(post?.[0]).toBe('/api/don-vi');
      expect(JSON.parse(String(post?.[1]?.body))).toEqual({
        tenDv: 'Lớp mới',
        capDv: 'LOP',
        idCha: 3,
      });
    });
  }, 20000);
});

describe('Xóa đợt nháp', () => {
  afterEach(() => vi.unstubAllGlobals());
  const dot = (ID_DK: number, TrangThai: string) => ({
    ID_DK,
    TenDot: `Đợt ${ID_DK}`,
    TrangThai,
    LoaiDot: 'DINH_KY',
    NgayBatDau: '2027-01-01',
    NgayKetThuc: '2027-01-05',
  });

  it('chỉ đợt nháp có nút Xóa; xác nhận rồi mới xóa', async () => {
    const goi = hien(<DotKhamPage />, 'VAN_THU', {
      '/dot-kham': [dot(1, 'NHAP'), dot(2, 'DA_GUI')],
    });
    expect(within(await dong('Đợt 2')).queryByRole('button', { name: 'Xóa' })).toBeNull();
    fireEvent.click(within(await dong('Đợt 1')).getByRole('button', { name: 'Xóa' }));
    expect(goi.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
    fireEvent.click(await screen.findByRole('button', { name: 'Xóa đợt' }));
    await waitFor(() =>
      expect(
        goi.mock.calls.some(([url, i]) => url === '/api/dot-kham/1' && i?.method === 'DELETE'),
      ).toBe(true),
    );
  }, 20000);
});
