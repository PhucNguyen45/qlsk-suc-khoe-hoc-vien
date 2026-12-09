// Mỗi test tái hiện một lỗi tìm thấy khi rà soát giao diện.
import { StrictMode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, Form, Input } from 'antd';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { AuthProvider } from '../../auth/AuthProvider';
import { AuthCtx, useAuth } from '../../auth/useAuth';
import { FormModal } from '../../components/FormModal';
import { QueryTable } from '../../components/QueryTable';
import { formatDate } from '../../format';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe('Tải lại trang', () => {
  it('không đẩy về đăng nhập khi phiên còn đang được kiểm tra', () => {
    window.history.pushState({}, '', '/');
    render(
      <AuthCtx.Provider
        value={{ user: null, isLoading: true, login: async () => {}, logout: async () => {} }}
      >
        <App />
      </AuthCtx.Provider>,
    );
    expect(window.location.pathname).toBe('/');
  });
});

describe('Đăng xuất', () => {
  it('xóa dữ liệu đã tải của người dùng trước', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.endsWith('/auth/logout')
          ? new Response(null, { status: 204 })
          : json({ idNd: 1, hoTen: 'Văn thư', vaiTro: 'VAN_THU', idTd: null }),
      ),
    );
    const qc = newClient();
    qc.setQueryData(['hoc-vien'], [{ ID_HV: 21 }]);
    function Nut() {
      const { logout } = useAuth();
      return <button onClick={() => logout()}>Thoát</button>;
    }
    render(
      <QueryClientProvider client={qc}>
        <AuthProvider>
          <Nut />
        </AuthProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(qc.getQueryData(['auth', 'me'])).toBeTruthy());
    fireEvent.click(screen.getByText('Thoát'));
    await waitFor(() => expect(qc.getQueryData(['auth', 'me'])).toBeNull());
    expect(qc.getQueryData(['hoc-vien'])).toBeUndefined();
  });
});

describe('Danh sách phân trang ở máy chủ', () => {
  it('tải được trang sau khi trang đầu đầy', async () => {
    const fetchMock = vi.fn(async (_url: string) =>
      json(Array.from({ length: 20 }, (_, i) => ({ ID_HV: i + 1 }))),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <QueryClientProvider client={newClient()}>
        <QueryTable<{ ID_HV: number }>
          title="Học viên"
          queryKey="hoc-vien"
          path="/hoc-vien"
          paged
          columns={[{ title: 'Mã', dataIndex: 'ID_HV' }]}
          rowKey="ID_HV"
        />
      </QueryClientProvider>,
    );
    const trangSau = screen.getByRole('button', { name: 'Trang sau' });
    await waitFor(() => expect(trangSau).toBeEnabled());
    fireEvent.click(trangSau);
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith('/api/hoc-vien?page=2&size=20', expect.anything()),
    );
  });
});

describe('Form để trống', () => {
  it('không gửi chuỗi rỗng cho trường tùy chọn', async () => {
    const onSubmit = vi.fn(async (_values: object) => {});
    render(
      <FormModal title="Thử" buttonLabel="Mở" onSubmit={onSubmit}>
        <Form.Item name="a" label="A">
          <Input />
        </Form.Item>
        <Form.Item name="b" label="B">
          <Input />
        </Form.Item>
      </FormModal>,
    );
    fireEvent.click(screen.getByText('Mở'));
    fireEvent.change(await screen.findByLabelText('A'), { target: { value: 'x' } });
    fireEvent.change(screen.getByLabelText('B'), { target: { value: 'y' } });
    fireEvent.change(screen.getByLabelText('B'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toStrictEqual({ a: 'x' });
  });
});

describe('Form mở lại', () => {
  it('không giữ giá trị đã nhập lần trước', async () => {
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <FormModal title="Thử" buttonLabel="Mở" onSubmit={async () => {}}>
          <Form.Item name="a" label="A">
            <Input />
          </Form.Item>
        </FormModal>
      </ConfigProvider>,
    );
    fireEvent.click(screen.getByText('Mở'));
    fireEvent.change(await screen.findByLabelText('A'), { target: { value: 'cũ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    await waitFor(() => expect(screen.queryByLabelText('A')).not.toBeInTheDocument());
    fireEvent.click(screen.getByText('Mở'));
    expect(await screen.findByLabelText('A')).toHaveValue('');
  });
});

describe('Định dạng ngày', () => {
  it('cột DATE giữ đúng ngày, không lệch theo múi giờ', () => {
    expect(formatDate('2026-12-10T00:00:00.000Z')).toBe('10/12/2026');
    expect(formatDate(null)).toBe('');
  });
});

describe('Form có giá trị mặc định', () => {
  it('hiện giá trị mặc định cả khi chạy trong StrictMode', async () => {
    render(
      <StrictMode>
        <FormModal
          title="Thử"
          buttonLabel="Mở"
          initialValues={{ a: 'mặc định' }}
          onSubmit={async () => {}}
        >
          <Form.Item name="a" label="A">
            <Input />
          </Form.Item>
        </FormModal>
      </StrictMode>,
    );
    fireEvent.click(screen.getByText('Mở'));
    expect(await screen.findByLabelText('A')).toHaveValue('mặc định');
  });
});
