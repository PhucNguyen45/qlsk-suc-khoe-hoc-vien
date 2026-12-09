import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { api, ApiError } from './client';

/**
 * Thao tác ghi. Lỗi từ backend (tiếng Việt) hiển thị nguyên văn.
 * Không khai báo body thì gửi chính biến truyền vào nếu nó là object.
 */
export function useApiAction<TVars>(opts: {
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  path: (v: TVars) => string;
  body?: (v: TVars) => unknown;
  invalidate: string[];
  successText: string;
}) {
  const qc = useQueryClient();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (v: TVars) => {
      const body = opts.body ? opts.body(v) : typeof v === 'object' ? v : undefined;
      return api<unknown>(opts.path(v), { method: opts.method, body: JSON.stringify(body) });
    },
    onSuccess: () => {
      message.success(opts.successText);
      opts.invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : 'Lỗi không xác định'),
  });
}
