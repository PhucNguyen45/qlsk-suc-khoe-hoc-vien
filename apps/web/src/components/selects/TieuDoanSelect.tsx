import { Select, type SelectProps } from 'antd';
import { useDonVi } from '../../hooks/useDonVi';

export function TieuDoanSelect(props: SelectProps<number>) {
  const { donVi, isLoading } = useDonVi();
  return (
    <Select
      placeholder="Chọn tiểu đoàn"
      style={{ minWidth: 180 }}
      {...props}
      loading={isLoading}
      options={donVi
        .filter((d) => d.CapDV === 'TIEU_DOAN')
        .map((d) => ({ value: d.ID_DV, label: d.TenDV }))}
    />
  );
}
