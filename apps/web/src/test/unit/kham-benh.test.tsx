// Màn hình khám của bác sĩ: mỗi ca đi theo từng bước, mỗi bước một việc chính.
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { KhamBenhPage } from '../../pages/kham-benh/KhamBenhPage';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(trangThai: string, luotKham: object[]) {
  const yc = {
    ID_YC: 7,
    ID_HV: 3,
    HoTen: 'Lê Hoàng Long',
    MucDo: 'KHAN',
    TrangThai: trangThai,
    NgayTao: '2026-12-08T01:00:00.000Z',
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.startsWith('/api/yeu-cau?')) return json([yc]);
      if (url === '/api/yeu-cau/7') return json({ ...yc, TrieuChung: 'Sốt cao', lichSu: [] });
      if (url.startsWith('/api/luot-kham')) return json(luotKham);
      if (url.startsWith('/api/hoc-vien/3')) return json({ ID_HV: 3, DiUng: 'Không' });
      return json([]);
    }),
  );
  render(
    <MemoryRouter>
      <AuthCtx.Provider
        value={{
          user: { idNd: 2, hoTen: 'Bác sĩ', vaiTro: 'BAC_SI', idTd: null },
          isLoading: false,
          login: async () => {},
          logout: async () => {},
        }}
      >
        <AntApp>
          <QueryClientProvider client={new QueryClient()}>
            <KhamBenhPage />
          </QueryClientProvider>
        </AntApp>
      </AuthCtx.Provider>
    </MemoryRouter>,
  );
}

const nut = (ten: RegExp) => screen.queryByRole('button', { name: ten });

describe('Khám bệnh', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('yêu cầu mới: chọn sẵn ca đầu tiên và chỉ mời tiếp nhận', async () => {
    hien('DA_GUI', []);
    await screen.findByRole('button', { name: /Tiếp nhận và bắt đầu khám/ });
    expect(nut(/Lưu kết quả khám/)).toBeNull();
    expect(nut(/Gửi về tiểu đoàn/)).toBeNull();
  });

  it('đang khám, chưa ghi gì: hiện ngay form khám', async () => {
    hien('DANG_KHAM', []);
    await screen.findByRole('button', { name: /Lưu kết quả khám/ });
    expect(screen.getByLabelText('Chẩn đoán')).toBeInTheDocument();
    expect(nut(/Gửi về tiểu đoàn/)).toBeNull();
  });

  it('đã ghi lượt khám: mặc định cho về, kê đơn và trả kết quả', async () => {
    hien('DANG_KHAM', [
      { ID_LK: 9, ID_HV: 3, HoTen: 'Lê Hoàng Long', LoaiKham: 'NGOAI_TRU', ChanDoan: 'Viêm họng' },
    ]);
    await screen.findByRole('button', { name: /Gửi về tiểu đoàn/ });
    expect(nut(/Kê đơn/)).not.toBeNull();
    expect(screen.getByLabelText('Kết luận')).toHaveValue('Viêm họng');
  });
});
