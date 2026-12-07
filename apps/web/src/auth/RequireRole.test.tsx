import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthCtx, type AuthValue } from './AuthContext';
import { RequireRole } from './RequireRole';
import type { Me } from './types';

const baThungUser: Me = { idNd: 2, hoTen: 'Lê Quốc Bảo', vaiTro: 'BAC_SI', idTd: null };

function withAuth(user: Me | null, ui: React.ReactNode) {
  const value: AuthValue = {
    user,
    isLoading: false,
    login: async () => {},
    logout: async () => {},
  };
  return <AuthCtx.Provider value={value}>{ui}</AuthCtx.Provider>;
}

describe('RequireRole', () => {
  it('hiển thị nội dung khi vai trò nằm trong danh sách cho phép', () => {
    render(
      withAuth(
        baThungUser,
        <RequireRole roles={['BAC_SI', 'CHU_NHIEM']}>
          <p>Nội dung bác sĩ</p>
        </RequireRole>,
      ),
    );
    expect(screen.getByText('Nội dung bác sĩ')).toBeInTheDocument();
  });

  it('báo không có quyền khi vai trò không nằm trong danh sách', () => {
    render(
      withAuth(
        baThungUser,
        <RequireRole roles={['VAN_THU']}>
          <p>Nội dung văn thư</p>
        </RequireRole>,
      ),
    );
    expect(screen.queryByText('Nội dung văn thư')).not.toBeInTheDocument();
    expect(screen.getByText('Không có quyền truy cập')).toBeInTheDocument();
  });
});
