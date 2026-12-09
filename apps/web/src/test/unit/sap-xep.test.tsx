// Bấm tiêu đề cột để sắp tăng, bấm lần nữa để sắp giảm.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryTable } from '../../components/QueryTable';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function hien(paged: boolean, fetch: (url: string) => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(fetch));
  render(
    <AntApp>
      <QueryClientProvider client={new QueryClient()}>
        <QueryTable<{ id: number }>
          title="Bảng"
          queryKey="x"
          path="/x"
          paged={paged}
          columns={[{ title: 'Mã', dataIndex: 'id' }]}
          rowKey="id"
        />
      </QueryClientProvider>
    </AntApp>,
  );
}

const thuTu = () =>
  [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row td')].map((o) => o.textContent);

describe('Sắp xếp cột', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('bảng tải đủ: sắp tại chỗ, số theo giá trị chứ không theo chữ', async () => {
    hien(false, async () => json([{ id: 10 }, { id: 2 }, { id: 33 }]));
    await screen.findByText('33');
    fireEvent.click(screen.getByRole('columnheader', { name: /Mã/ }));
    await waitFor(() => expect(thuTu()).toEqual(['2', '10', '33']));
    fireEvent.click(screen.getByRole('columnheader', { name: /Mã/ }));
    await waitFor(() => expect(thuTu()).toEqual(['33', '10', '2']));
  });

  it('bảng phân trang: nhờ máy chủ sắp trên toàn bộ dữ liệu', async () => {
    const daGoi: string[] = [];
    hien(true, async (url) => {
      daGoi.push(url);
      return json([{ id: 1 }]);
    });
    await screen.findByText('1');
    fireEvent.click(screen.getByRole('columnheader', { name: /Mã/ }));
    await waitFor(() => expect(daGoi.at(-1)).toContain('sap=id&chieu=asc'));
    fireEvent.click(screen.getByRole('columnheader', { name: /Mã/ }));
    await waitFor(() => expect(daGoi.at(-1)).toContain('sap=id&chieu=desc'));
  });
});
