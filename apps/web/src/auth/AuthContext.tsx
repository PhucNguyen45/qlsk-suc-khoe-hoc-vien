import { createContext, useContext, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, post } from '../api/client';
import type { Me } from './types';

export interface AuthValue {
  user: Me | null;
  isLoading: boolean;
  login: (tenDangNhap: string, matKhau: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthCtx = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();

  const me = useQuery({
    queryKey: ['auth', 'me'],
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

  const loginMut = useMutation({
    mutationFn: (v: { tenDangNhap: string; matKhau: string }) =>
      post<{ user: Me }>('/auth/login', v),
    onSuccess: (data) => qc.setQueryData(['auth', 'me'], data.user),
  });

  const logoutMut = useMutation({
    mutationFn: () => post<void>('/auth/logout'),
    onSuccess: () => qc.setQueryData(['auth', 'me'], null),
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

export function useAuth(): AuthValue {
  const v = useContext(AuthCtx);
  if (!v) throw new Error('useAuth phải được dùng trong AuthProvider');
  return v;
}
