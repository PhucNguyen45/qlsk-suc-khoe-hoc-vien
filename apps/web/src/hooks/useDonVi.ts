import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { DonVi } from '../types/schema';

/** Danh sách đơn vị. API chỉ cho văn thư, chủ nhiệm, quản trị: vai trò khác phải đặt enabled = false. */
export function useDonVi(enabled = true) {
  const q = useQuery({
    queryKey: ['don-vi'],
    queryFn: () => api<DonVi[]>('/don-vi'),
    enabled,
    staleTime: 5 * 60_000,
  });
  const donVi = q.data ?? [];
  return {
    donVi,
    isLoading: q.isLoading,
    tenDonVi: (id: number | null | undefined) =>
      donVi.find((d) => d.ID_DV === id)?.TenDV ?? id ?? '',
  };
}
