import type { ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, post } from '../api/client';
import { AuthCtx, type AuthValue } from './useAuth';
import type { Me } from './types';

const ME_KEY = ['auth', 'me'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();

  const me = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await api<Me>('/auth/me');
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    retry: false,
  });

  // Dữ liệu đã tải thuộc phạm vi của người dùng trước: bỏ hết khi đổi phiên
  const doiPhien = (user: Me | null) => {
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== ME_KEY[0] });
    qc.setQueryData(ME_KEY, user);
  };

  const loginMut = useMutation({
    mutationFn: (v: { tenDangNhap: string; matKhau: string }) =>
      post<{ user: Me }>('/auth/login', v),
    onSuccess: (data) => doiPhien(data.user),
  });

  const logoutMut = useMutation({
    mutationFn: () => post<void>('/auth/logout'),
    onSuccess: () => doiPhien(null),
  });

  const value: AuthValue = {
    user: me.data ?? null,
    isLoading: me.isLoading,
    login: async (tenDangNhap, matKhau) => {
      await loginMut.mutateAsync({ tenDangNhap, matKhau });
    },
    logout: async () => {
      await logoutMut.mutateAsync();
    },
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
