import { createContext, useContext } from 'react';
import type { Me } from './types';

export interface AuthValue {
  user: Me | null;
  isLoading: boolean;
  login: (tenDangNhap: string, matKhau: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthCtx = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const v = useContext(AuthCtx);
  if (!v) throw new Error('useAuth phải được dùng trong AuthProvider');
  return v;
}
