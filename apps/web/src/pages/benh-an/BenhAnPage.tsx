import { useState } from 'react';
import { Button, Drawer, Segmented } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useAuth } from '../../auth/useAuth';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { TRANG_THAI_BENH_AN, toOptions } from '../../labels';
import type { BenhAn } from '../../types/schema';
import { ChiTietBenhAn } from './ChiTietBenhAn';
import { CreateBenhAn } from './CreateBenhAn';

const TAT_CA = '';

export function BenhAnPage() {
  const { user } = useAuth();
  const [trangThai, setTrangThai] = useState<string>('DANG_DIEU_TRI');
  const [dangXem, setDangXem] = useState<BenhAn | null>(null);

  const columns: ColumnsType<BenhAn> = [
    { title: 'Mã', dataIndex: 'ID_BA' },
    {
      title: 'Học viên',
      dataIndex: 'HoTen',
      render: (hoTen, r) => (
        <Button type="link" style={{ padding: 0 }} onClick={() => setDangXem(r)}>
          {hoTen}
        </Button>
      ),
    },
    { title: 'Đơn vị', dataIndex: 'TenTieuDoan' },
    { title: 'Vào viện', dataIndex: 'NgayVaoVien', render: formatDateTime },
    { title: 'Nhóm bệnh', dataIndex: 'NhomBenhChinh' },
    { title: 'Chẩn đoán', dataIndex: 'ChanDoanVaoVien' },
    {
      title: 'Trạng thái',
      dataIndex: 'TrangThai',
      render: (v) => <StatusTag map={TRANG_THAI_BENH_AN} value={v} />,
    },
  ];

  return (
    <>
      <QueryTable<BenhAn>
        title="Bệnh án"
        subtitle="Điều trị nội trú: diễn biến, y lệnh, đơn thuốc, ra viện"
        queryKey="benh-an"
        path="/benh-an"
        paged
        params={{ trangThai }}
        filters={
          <Segmented
            value={trangThai}
            onChange={setTrangThai}
            options={[...toOptions(TRANG_THAI_BENH_AN), { value: TAT_CA, label: 'Tất cả' }]}
          />
        }
        columns={columns}
        rowKey="ID_BA"
        emptyText="Không có bệnh án"
        toolbar={user?.vaiTro === 'BAC_SI' ? <CreateBenhAn /> : undefined}
      />
      <Drawer
        title={dangXem && `Bệnh án ${dangXem.ID_BA} · ${dangXem.HoTen}`}
        open={dangXem !== null}
        onClose={() => setDangXem(null)}
        size={760}
        destroyOnHidden
      >
        {dangXem && <ChiTietBenhAn idBa={dangXem.ID_BA} />}
      </Drawer>
    </>
  );
}
