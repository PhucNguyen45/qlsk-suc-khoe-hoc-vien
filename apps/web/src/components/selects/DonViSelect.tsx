import { Select, type SelectProps } from 'antd';
import { useDonVi } from '../../hooks/useDonVi';
import type { DonVi } from '../../types/schema';

/** Đại đội và lớp thuộc tiểu đoàn đã chọn. */
export function DonViSelect({ idTd, ...props }: SelectProps<number> & { idTd?: number }) {
  const { donVi, isLoading } = useDonVi();
  const byId = new Map(donVi.map((d) => [d.ID_DV, d]));
  // Tên kèm đơn vị cha, ví dụ "Đại đội 1 / Lớp 1"
  const duongDan = (d: DonVi): DonVi[] => {
    const cha = d.ID_DV_Cha === null ? undefined : byId.get(d.ID_DV_Cha);
    return cha ? [...duongDan(cha), d] : [d];
  };
  const options = donVi
    .filter((d) => d.CapDV !== 'TIEU_DOAN' && duongDan(d)[0].ID_DV === idTd)
    .map((d) => ({
      value: d.ID_DV,
      label: duongDan(d)
        .slice(1)
        .map((x) => x.TenDV)
        .join(' / '),
    }));
  return (
    <Select
      placeholder={idTd ? 'Chọn đơn vị' : 'Chọn tiểu đoàn trước'}
      {...props}
      disabled={!idTd}
      loading={isLoading}
      options={options}
    />
  );
}
