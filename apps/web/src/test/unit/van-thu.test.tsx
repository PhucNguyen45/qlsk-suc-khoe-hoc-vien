// Phản hồi của người dùng cho màn hình văn thư.
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import { describe, expect, it, vi } from 'vitest';
import { QueryTable } from '../../components/QueryTable';
import { coTheGuiLich } from '../../pages/dot-kham/coTheGuiLich';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe('Gửi lịch', () => {
  it('chỉ đợt nháp mới còn nút gửi', () => {
    expect(coTheGuiLich('NHAP')).toBe(true);
    for (const tt of ['DA_GUI', 'DANG_KHAM', 'DA_DONG'] as const) {
      expect(coTheGuiLich(tt)).toBe(false);
    }
  });
});

describe('Phân trang có tổng số', () => {
  it('hiện Trang x/n và khóa nút ở trang cuối', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('/dem')
          ? json({ tong: 20 })
          : json(Array.from({ length: 20 }, (_, i) => ({ id: i }))),
      ),
    );
    render(
      <AntApp>
        <QueryClientProvider client={new QueryClient()}>
          <QueryTable<{ id: number }>
            title="Học viên"
            queryKey="hoc-vien"
            path="/hoc-vien"
            countPath="/hoc-vien/dem"
            paged
            columns={[{ title: 'Mã', dataIndex: 'id' }]}
            rowKey="id"
          />
        </QueryClientProvider>
      </AntApp>,
    );
    await screen.findByText('Trang 1/1');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled());
  });
});
