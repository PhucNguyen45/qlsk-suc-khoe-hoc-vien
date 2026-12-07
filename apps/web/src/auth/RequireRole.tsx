import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { Role } from '../types/schema';

// Chỉ ẩn/hiện giao diện. Việc chặn thật nằm ở backend (guard) và CSDL (RLS, thủ tục).
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.vaiTro)) return <p>Không có quyền truy cập</p>;
  return <>{children}</>;
}
