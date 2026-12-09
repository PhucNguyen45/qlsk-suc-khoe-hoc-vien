// Tra cứu một học viên: mỗi vai trò thấy đúng phần lịch sử được phép.
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { HocVienPage } from '../../pages/hoc-vien/HocVienPage';
import { ROUTES } from '../../routes';
import type { Role } from '../../types/schema';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const hv = { ID_HV: 3, HoTen: 'Lê Hoàng Long', ID_DV: 7, ID_TD: 1 };

function hien(vaiTro: Role) {
  const duLieu: Record<string, unknown> = {
    '/hoc-vien/3/tien-su': {
      luotKham: [{ ID_LK: 1, ThoiDiem: '2026-06-01T01:00:00.000Z', ChanDoan: 'Viêm phổi cũ' }],
      benhAn: [{ ID_BA: 5, NgayVaoVien: '2026-06-01T01:00:00.000Z', ChanDoanVaoVien: 'Viêm phổi' }],
      phieu: null,
      phieuCu: [],
      giayChuyen: [{ SoGiay: 'CT-2026-1', NoiChuyenDen: 'Viện 103', TrangThai: 'HOAN_THANH' }],
    },
    '/hoc-vien/3/ket-qua-tom-tat': [
      { ID_YC: 1, KetLuanChung: 'Kết luận gửi đơn vị', NgayTra: '2026-06-01T01:00:00.000Z' },
    ],
    '/hoc-vien/3': hv,
    '/hoc-vien/dem': { tong: 1 },
    '/hoc-vien?': [hv],
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const khop = Object.keys(duLieu).find((k) => url.startsWith(`/api${k}`));
      return json(khop ? duLieu[khop] : []);
    }),
  );
  render(
    <AuthCtx.Provider
      value={{
        user: { idNd: 1, hoTen: 'X', vaiTro, idTd: vaiTro === 'QUAN_Y_TD' ? 1 : null },
        isLoading: false,
        login: async () => {},
        logout: async () => {},
      }}
    >
      <AntApp>
        <QueryClientProvider client={new QueryClient()}>
          <HocVienPage />
        </QueryClientProvider>
      </AntApp>
    </AuthCtx.Provider>,
  );
}

const mo = async () =>
  fireEvent.click(await screen.findByRole('button', { name: 'Lê Hoàng Long' }));

describe('Học viên và lịch sử khám', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('bác sĩ không có mục Học viên: chỉ xem tiền sử người đang khám', () => {
    const roles = ROUTES.find((r) => r.path === '/hoc-vien')!.roles;
    expect([...roles].sort()).toEqual(['CHU_NHIEM', 'QUAN_Y_TD', 'VAN_THU']);
  });

  it('chủ nhiệm xem đầy đủ: tiền sử, chuyển tuyến, mở được bệnh án', async () => {
    hien('CHU_NHIEM');
    await mo();
    await screen.findByText('Viêm phổi cũ');
    expect(screen.getByText(/CT-2026-1/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mở bệnh án' })).toBeInTheDocument();
  });

  it('quân y chỉ xem kết quả tóm tắt đã gửi về đơn vị', async () => {
    hien('QUAN_Y_TD');
    await mo();
    await screen.findByText('Kết luận gửi đơn vị');
    expect(screen.queryByText('Viêm phổi cũ')).toBeNull();
  });
});
