import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { api, ApiError } from './client';

// Thao tác ghi gọi API thật; lỗi từ backend (tiếng Việt) hiển thị nguyên văn.
export function useApiAction<TVars>(opts: {
  method: 'POST' | 'PATCH' | 'PUT';
  path: (v: TVars) => string;
  body?: (v: TVars) => unknown;
  invalidate: string[];
  successText: string;
}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: TVars) =>
      api<unknown>(opts.path(v), {
        method: opts.method,
        body: opts.body ? JSON.stringify(opts.body(v)) : undefined,
      }),
    onSuccess: () => {
      message.success(opts.successText);
      opts.invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : 'Lỗi không xác định'),
  });
}

// Chuyển giá trị datetime-local (YYYY-MM-DDTHH:mm) sang chuỗi backend nhận (giữ giờ địa phương, thêm giây)
export function toLocalDateTime(v: string): string {
  return v.length === 16 ? `${v}:00` : v;
}
