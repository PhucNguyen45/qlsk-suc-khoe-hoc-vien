import { useState } from 'react';
import { Alert, Button, Drawer, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { QueryTable } from '../../components/QueryTable';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { LOAI_KHAM } from '../../labels';
import type { LuotKham } from '../../types/schema';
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
    { title: 'Đơn vị', dataIndex: 'TenDonVi' },
    { title: 'Chẩn đoán', dataIndex: 'ChanDoan' },
    { title: 'Nhóm bệnh', dataIndex: 'NhomBenh' },
    {
      title: 'Xử trí',
      dataIndex: 'LoaiKham',
      render: (v, r) => (
        <>
          <StatusTag map={LOAI_KHAM} value={v} />
          {!!r.SoGiayChuyen && <Tag color="purple">Chuyển tuyến</Tag>}
        </>
      ),
    },
    { title: 'Đơn thuốc', dataIndex: 'SoDonThuoc', render: (n) => (n ? `${n} đơn` : '—') },
    { title: 'Bác sĩ', dataIndex: 'TenBacSi' },
  ];

  return (
    <>
      <QueryTable<LuotKham>
        title="Sổ khám bệnh"
        subtitle="Tra cứu các lượt đã khám, bấm tên học viên để xem"
        queryKey="luot-kham"
        path="/luot-kham"
        paged
        columns={columns}
        rowKey="ID_LK"
        emptyText="Chưa có lượt khám"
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
