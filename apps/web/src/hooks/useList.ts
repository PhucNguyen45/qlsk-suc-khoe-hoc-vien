import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

/** Đọc một danh sách. key trùng với queryKey của bảng để thao tác ghi làm mới cả hai. */
export function useList<T>(key: string, path: string) {
  return useQuery({ queryKey: [key, path], queryFn: () => api<T[]>(path) });
}
