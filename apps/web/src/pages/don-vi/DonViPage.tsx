import { useState } from 'react';
import { Card, Flex, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PageHeader } from '../../components/PageHeader';
import { soSanh } from '../../components/sapXep';
import { useDonVi } from '../../hooks/useDonVi';
import { useList } from '../../hooks/useList';
import type { CapDonVi, DonVi, NguoiDung } from '../../types/schema';
import { DoiTenDonVi, ThemDonVi } from './DonViForm';
import { TEN_CAP } from './tenCap';

const CAP_DUOI: Partial<Record<CapDonVi, CapDonVi>> = { TIEU_DOAN: 'DAI_DOI', DAI_DOI: 'LOP' };

type Nut = DonVi & { children?: Nut[] };

/** Dựng cây theo đơn vị cha, anh em xếp theo tên ("Đại đội 2" trước "Đại đội 10"). */
function dungCay(ds: DonVi[], idCha: number | null = null): Nut[] {
  return ds
    .filter((d) => d.ID_DV_Cha === idCha)
    .sort((a, b) => soSanh(a.TenDV, b.TenDV))
    .map((d) => {
      const con = dungCay(ds, d.ID_DV);
      return con.length ? { ...d, children: con } : d;
    });
}

export function DonViPage() {
  const { donVi, isLoading } = useDonVi();
  const taiKhoan = useList<NguoiDung>('tai-khoan', '/tai-khoan');
  // Mặc định mở hết cây, kể cả đơn vị vừa thêm; chỉ nhớ những nhánh người dùng đã gập
  const [dongLai, setDongLai] = useState<number[]>([]);

  const columns: ColumnsType<Nut> = [
    { title: 'Đơn vị', dataIndex: 'TenDV' },
    { title: 'Cấp', dataIndex: 'CapDV', render: (v: CapDonVi) => TEN_CAP[v] },
    {
      title: 'Quân y phụ trách',
      render: (_, r) => {
        if (r.CapDV !== 'TIEU_DOAN' || !taiKhoan.data) return null;
        const quanY = taiKhoan.data.filter(
          (t) => t.VaiTro === 'QUAN_Y_TD' && t.ID_TD === r.ID_DV && t.TrangThai === 'HOAT_DONG',
        );
        return quanY.length ? (
          quanY.map((t) => t.HoTen).join(', ')
        ) : (
          <Tag color="orange">Chưa có quân y</Tag>
        );
      },
    },
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Flex wrap>
          {CAP_DUOI[r.CapDV] && <ThemDonVi cap={CAP_DUOI[r.CapDV]!} cha={r} />}
          <DoiTenDonVi donVi={r} />
        </Flex>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Đơn vị"
        subtitle="Tiểu đoàn, đại đội, lớp. Tài khoản quân y được gắn ở trang Tài khoản."
        extra={<ThemDonVi cap="TIEU_DOAN" />}
      />
      <Card styles={{ body: { padding: 16 } }}>
        <Table<Nut>
          rowKey="ID_DV"
          columns={columns}
          dataSource={dungCay(donVi)}
          loading={isLoading}
          pagination={false}
          scroll={{ x: 720 }}
          expandable={{
            expandedRowKeys: donVi.map((d) => d.ID_DV).filter((id) => !dongLai.includes(id)),
            onExpand: (mo, r) =>
              setDongLai((cu) => (mo ? cu.filter((id) => id !== r.ID_DV) : [...cu, r.ID_DV])),
          }}
        />
      </Card>
    </>
  );
}
