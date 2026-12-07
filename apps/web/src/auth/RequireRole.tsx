import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Result, Spin } from 'antd';
import { useAuth } from './useAuth';
import type { Role } from '../types/schema';

// Chỉ ẩn/hiện giao diện. Việc chặn thật nằm ở backend (guard) và CSDL (RLS, thủ tục).
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Spin style={{ display: 'block', margin: 48 }} />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.vaiTro)) {
    return <Result status="403" title="Không có quyền truy cập" />;
  }
  return <>{children}</>;
}
