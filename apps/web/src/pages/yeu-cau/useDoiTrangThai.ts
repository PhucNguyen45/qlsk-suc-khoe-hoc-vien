import { useApiAction } from '../../api/mutate';
import type { TrangThaiYeuCau } from '../../types/schema';

export interface DoiTrangThaiVars {
  idYc: number;
  trangThaiMoi: TrangThaiYeuCau;
  lyDo?: string;
}

export function useDoiTrangThai() {
  return useApiAction<DoiTrangThaiVars>({
    method: 'PATCH',
    path: (v) => `/yeu-cau/${v.idYc}/trang-thai`,
    body: ({ trangThaiMoi, lyDo }) => ({ trangThaiMoi, lyDo }),
    invalidate: ['yeu-cau'],
    successText: 'Đã cập nhật yêu cầu khám',
  });
}
