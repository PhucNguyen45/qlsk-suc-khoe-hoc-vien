import { useState } from 'react';
import { Alert, Button, Drawer, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { LOAI_KHAM } from '../../labels';
import type { LuotKham } from '../../types/schema';
import { CreateLuotKham } from './CreateLuotKham';
import { ThongTinLuotKham } from './ThongTinLuotKham';

export function LuotKhamPage() {
  const [dangXem, setDangXem] = useState<LuotKham | null>(null);

  const columns: ColumnsType<LuotKham> = [
    { title: 'Thời điểm', dataIndex: 'ThoiDiem', render: formatDateTime },
    {
      title: 'Học viên',
      dataIndex: 'HoTen',
      render: (hoTen, r) => (
        <Button type="link" style={{ padding: 0 }} onClick={() => setDangXem(r)}>
          {hoTen}
        </Button>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'LoaiKham',
      render: (v) => <StatusTag map={LOAI_KHAM} value={v} />,
    },
    { title: 'Nhóm bệnh', dataIndex: 'NhomBenh' },
    { title: 'Chẩn đoán', dataIndex: 'ChanDoan' },
    {
      title: 'Đơn thuốc',
      dataIndex: 'SoDonThuoc',
      render: (n) => (n ? <Tag color="green">{n} đơn</Tag> : <Tag>Chưa kê</Tag>),
    },
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Button type="link" onClick={() => setDangXem(r)}>
          Xem, kê đơn
        </Button>
      ),
    },
  ];

  return (
    <>
      <QueryTable<LuotKham>
        title="Lượt khám"
        subtitle="Khám và kê đơn hằng ngày"
        queryKey="luot-kham"
        path="/luot-kham"
        paged
        columns={columns}
        rowKey="ID_LK"
        emptyText="Chưa có lượt khám"
        toolbar={<CreateLuotKham />}
      />
      <Drawer
        title={dangXem && `Lượt khám ${dangXem.ID_LK} · ${dangXem.HoTen}`}
        open={dangXem !== null}
        onClose={() => setDangXem(null)}
        size={640}
        destroyOnHidden
      >
        {dangXem && (
          <>
            {dangXem.DiUng && dangXem.DiUng !== 'Không' && (
              <Alert
                type="error"
                showIcon
                title={`Dị ứng: ${dangXem.DiUng}`}
                style={{ marginBottom: 16 }}
              />
            )}
            <ThongTinLuotKham luotKham={dangXem} />
          </>
        )}
      </Drawer>
    </>
  );
}
