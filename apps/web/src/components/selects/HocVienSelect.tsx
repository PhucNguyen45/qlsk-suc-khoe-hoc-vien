import { useState } from 'react';
import { Select, type SelectProps } from 'antd';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import type { VTdHocVien } from '../../types/schema';

/** Tìm học viên theo tên (máy chủ lọc theo phạm vi của người dùng). */
export function HocVienSelect(props: SelectProps<number>) {
  const [q, setQ] = useState('');
  const hocVien = useQuery({
    queryKey: ['hoc-vien', 'tim', q],
    queryFn: () => api<VTdHocVien[]>(`/hoc-vien?size=50&q=${encodeURIComponent(q)}`),
    placeholderData: keepPreviousData,
  });
  return (
    <Select
      placeholder="Gõ tên học viên để tìm"
      {...props}
      showSearch={{ filterOption: false, onSearch: setQ }}
      loading={hocVien.isFetching}
      options={(hocVien.data ?? []).map((h) => ({
        value: h.ID_HV,
        label: `${h.HoTen} (mã ${h.ID_HV})`,
      }))}
    />
  );
}
