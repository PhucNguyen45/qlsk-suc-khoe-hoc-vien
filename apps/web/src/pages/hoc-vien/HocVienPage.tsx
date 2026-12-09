import { useState } from 'react';
import { Button, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../../components/QueryTable';
import { useAuth } from '../../auth/useAuth';
import { formatDate } from '../../format';
import { useDonVi } from '../../hooks/useDonVi';
import { GIOI_TINH } from '../../labels';
import type { HocVienRow } from '../../types/schema';
import { ChiTietHocVien } from './ChiTietHocVien';
import { CreateHocVien } from './CreateHocVien';

export function HocVienPage() {
  const { user } = useAuth();
  const vaiTro = user?.vaiTro;
  const { tenDonVi } = useDonVi();
  const [dangXem, setDangXem] = useState<HocVienRow | null>(null);

  // Quân y tiểu đoàn chỉ nhận họ tên và đơn vị (view v_TD_HocVien)
  const chiTiet: ColumnsType<HocVienRow> =
    vaiTro === 'QUAN_Y_TD'
      ? []
      : [
          { title: 'Ngày sinh', dataIndex: 'NgaySinh', render: formatDate },
          {
            title: 'Giới tính',
            dataIndex: 'GioiTinh',
            render: (v: keyof typeof GIOI_TINH) => GIOI_TINH[v]?.text,
          },
          { title: 'Cấp bậc', dataIndex: 'CapBac' },
          {
            title: 'Dị ứng',
            dataIndex: 'DiUng',
            render: (v) => (v && v !== 'Không' ? <Tag color="red">{v}</Tag> : v),
          },
        ];

  return (
    <>
      <QueryTable<HocVienRow>
        title="Học viên"
        subtitle={
          vaiTro === 'VAN_THU'
            ? 'Bấm vào tên để xem hồ sơ'
            : 'Bấm vào tên để xem hồ sơ và lịch sử khám chữa bệnh'
        }
        queryKey="hoc-vien"
        path="/hoc-vien"
        countPath="/hoc-vien/dem"
        paged
        searchPlaceholder="Tìm theo họ tên"
        emptyText="Không tìm thấy học viên"
        columns={[
          { title: 'Mã', dataIndex: 'ID_HV' },
          {
            title: 'Họ tên',
            dataIndex: 'HoTen',
            render: (hoTen, r) => (
              <Button type="link" style={{ padding: 0 }} onClick={() => setDangXem(r)}>
                {hoTen}
              </Button>
            ),
          },
          ...chiTiet,
          { title: 'Đơn vị', dataIndex: 'ID_DV', render: tenDonVi },
          // Quân y chỉ thấy học viên tiểu đoàn mình nên cột này luôn một giá trị
          ...(vaiTro === 'QUAN_Y_TD'
            ? []
            : [{ title: 'Tiểu đoàn', dataIndex: 'ID_TD' as const, render: tenDonVi }]),
        ]}
        rowKey="ID_HV"
        toolbar={vaiTro === 'VAN_THU' ? <CreateHocVien /> : undefined}
      />
      <ChiTietHocVien hocVien={dangXem} tenDonVi={tenDonVi} onClose={() => setDangXem(null)} />
    </>
  );
}
