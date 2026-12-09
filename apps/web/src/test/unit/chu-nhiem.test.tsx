// Chủ nhiệm quân y: xem hồ sơ rồi duyệt, không nhập liệu.
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthCtx } from '../../auth/useAuth';
import { BaoCaoPage } from '../../pages/BaoCaoPage';
import { ChuyenTuyenPage } from '../../pages/chuyen-tuyen/ChuyenTuyenPage';
import { DotKhamPage } from '../../pages/dot-kham/DotKhamPage';
import { ThongTinLuotKham } from '../../pages/luot-kham/ThongTinLuotKham';
import { PhieuKhamPage } from '../../pages/phieu-kham/PhieuKhamPage';
import { ROUTES } from '../../routes';
import type { LuotKham } from '../../types/schema';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const daGoi: string[] = [];

function hien(trang: ReactNode, duLieu: Record<string, unknown>) {
  daGoi.length = 0;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      daGoi.push(url);
      const khop = Object.keys(duLieu).find((k) => url.startsWith(`/api${k}`));
      return json(khop ? duLieu[khop] : []);
    }),
  );
  render(
    <MemoryRouter>
      <AuthCtx.Provider
        value={{
          user: { idNd: 3, hoTen: 'Chủ nhiệm', vaiTro: 'CHU_NHIEM', idTd: null },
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

describe('Chủ nhiệm quân y', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('menu không còn trang Duyệt trùng, có tra cứu Học viên', () => {
    const menu = ROUTES.filter((r) => !r.hidden && r.roles.includes('CHU_NHIEM')).map(
      (r) => r.path,
    );
    expect(menu.sort()).toEqual(
      [
        '/bao-cao',
        '/benh-an',
        '/canh-bao',
        '/chuyen-tuyen',
        '/dot-kham',
        '/hoc-vien',
        '/luot-kham',
        '/phieu-kham',
        '/tong-quan',
      ].sort(),
    );
  });

  it('phiếu khám mở sẵn danh sách chờ duyệt, duyệt ngay trên dòng', async () => {
    hien(<PhieuKhamPage />, {
      '/phieu-kham': [{ ID_PK: 4, HoTen: 'Nguyễn Văn An', TrangThai: 'CHO_DUYET' }],
    });
    await screen.findByRole('button', { name: /^Duyệt$/ });
    expect(daGoi.some((u) => u.includes('trangThai=CHO_DUYET'))).toBe(true);
  });

  it('giấy chuyển tuyến: phải mở hồ sơ, thấy lý do và tiền sử rồi mới duyệt', async () => {
    hien(<ChuyenTuyenPage />, {
      '/chuyen-tuyen': [
        {
          ID_GCT: 1,
          ID_HV: 3,
          SoGiay: 'CT-1',
          HoTen: 'Lê Hoàng Long',
          TrangThai: 'CHO_DUYET',
          LyDoChuyen: 'Cần chụp cắt lớp',
          TenBacSiDeNghi: 'Lê Quốc Bảo',
        },
      ],
      '/hoc-vien/3/tien-su': {
        luotKham: [{ ID_LK: 1, ThoiDiem: '2026-06-01T01:00:00.000Z', ChanDoan: 'Viêm phổi cũ' }],
        benhAn: [],
        phieu: null,
      },
    });
    await screen.findByText('CT-1');
    expect(nut(/^Duyệt$/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Xem hồ sơ/ }));
    await screen.findByText(/Viêm phổi cũ/);
    expect(screen.getByRole('button', { name: /^Duyệt$/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Không duyệt/ })).toBeInTheDocument();
  });

  it('đợt khám và sổ khám chỉ để xem', async () => {
    hien(<DotKhamPage />, {
      '/dot-kham': [{ ID_DK: 1, TenDot: 'Đợt nháp', TrangThai: 'NHAP', SoLich: 0 }],
    });
    await screen.findByText('Đợt nháp');
    expect(nut(/Tạo đợt khám|Gửi lịch|^Sửa$/)).toBeNull();
    hien(<ThongTinLuotKham luotKham={{ ID_LK: 1, LoaiKham: 'NGOAI_TRU' } as LuotKham} />, {});
    await screen.findByText('Đơn thuốc');
    expect(nut(/Mở ca khám/)).toBeNull();
  });

  it('duyệt báo cáo của đợt đã đóng', async () => {
    hien(<BaoCaoPage />, {
      '/dot-kham': [{ ID_DK: 1, TenDot: 'Đợt', TrangThai: 'DA_DONG', NgayKetThuc: '2026-06-21' }],
      '/bao-cao/tong-hop': {
        dot: { TenDot: 'Đợt', NgayBatDau: '2026-06-11', NgayKetThuc: '2026-06-21' },
        donVi: [],
        nhomBenh: [],
        duyet: null,
      },
    });
    await screen.findByRole('button', { name: /Duyệt báo cáo/ });
  });
});

describe('In giấy chuyển tuyến (M11)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('chủ nhiệm không in giấy: việc in là của bác sĩ lập giấy', async () => {
    hien(<ChuyenTuyenPage />, {
      '/chuyen-tuyen': [{ ID_GCT: 1, SoGiay: 'CT-9', HoTen: 'A', TrangThai: 'DA_DUYET' }],
    });
    await screen.findByText('CT-9');
    expect(nut(/^printer In$|^In$/)).toBeNull();
  });
});
