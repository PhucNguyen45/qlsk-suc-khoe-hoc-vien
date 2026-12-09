// Nút thao tác trên giấy chuyển tuyến phải khớp vai trò và trạng thái.
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp } from 'antd';
import { describe, expect, it } from 'vitest';
import { ThaoTacGiay } from '../../pages/chuyen-tuyen/ThaoTacGiay';
import type { GiayChuyen, Role, TrangThaiGiay } from '../../types/schema';

function nut(vaiTro: Role, TrangThai: TrangThaiGiay): string[] {
  const { unmount } = render(
    <AntApp>
      <QueryClientProvider client={new QueryClient()}>
        <ThaoTacGiay vaiTro={vaiTro} giay={{ ID_GCT: 1, TrangThai } as GiayChuyen} />
      </QueryClientProvider>
    </AntApp>,
  );
  const ten = screen.queryAllByRole('button').map((b) => b.textContent!.trim());
  unmount();
  return ten;
}

describe('Thao tác giấy chuyển tuyến', () => {
  it('chờ duyệt: chủ nhiệm duyệt hoặc không, bác sĩ sửa hoặc hủy', () => {
    expect(nut('CHU_NHIEM', 'CHO_DUYET')).toEqual(['Duyệt', 'Không duyệt']);
    expect(nut('BAC_SI', 'CHO_DUYET')).toEqual(['Sửa', 'Hủy giấy']);
    expect(nut('VAN_THU', 'CHO_DUYET')).toEqual([]);
  });

  it('đã duyệt thì bác sĩ chuyển đi, đã chuyển thì ghi kết quả, xong thì hết thao tác', () => {
    expect(nut('BAC_SI', 'DA_DUYET')).toEqual(['Đã chuyển đi']);
    expect(nut('BAC_SI', 'DA_CHUYEN')).toEqual(['Ghi kết quả']);
    expect(nut('CHU_NHIEM', 'DA_CHUYEN')).toEqual([]);
    expect(nut('VAN_THU', 'DA_DUYET')).toEqual([]);
    expect(nut('BAC_SI', 'HOAN_THANH')).toEqual([]);
  });
});
