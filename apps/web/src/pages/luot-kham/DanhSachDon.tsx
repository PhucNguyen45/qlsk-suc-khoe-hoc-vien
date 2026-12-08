import { coSapXep } from '../../components/sapXep';
import { Card, Empty, Flex, Skeleton, Table, Typography } from 'antd';
import { useAuth } from '../../auth/useAuth';
import { formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import type { DonThuoc } from '../../types/schema';
import { InDon } from './InDon';

export function DanhSachDon({ nguon }: { nguon: { idLk: number } | { idBa: number } }) {
  const { user } = useAuth();
  const dieuKien = 'idLk' in nguon ? `idLk=${nguon.idLk}` : `idBa=${nguon.idBa}`;
  const don = useList<DonThuoc>('don-thuoc', `/don-thuoc?${dieuKien}`);
  if (don.isLoading) return <Skeleton active />;
  if (!don.data?.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa kê đơn" />;
  }
  return (
    <Flex vertical gap={12}>
      {don.data.map((d) => (
        <Card
          key={d.ID_DT}
          size="small"
          title={`Đơn ${d.ID_DT} · ${formatDateTime(d.NgayKe)}`}
          extra={
            <Flex align="center" gap={8}>
              <Typography.Text type="secondary">{d.TenBacSi}</Typography.Text>
              {user?.vaiTro === 'BAC_SI' && <InDon don={d} />}
            </Flex>
          }
        >
          <Table
            rowKey="STT"
            size="small"
            pagination={false}
            scroll={{ x: 480 }}
            dataSource={d.thuoc}
            columns={coSapXep<DonThuoc['thuoc'][number]>([
              {
                title: 'Thuốc',
                dataIndex: 'TenThuoc',
                render: (_, t) => [t.TenThuoc, t.HamLuong].filter(Boolean).join(' '),
              },
              {
                title: 'Cách dùng',
                dataIndex: 'DuongDung',
                render: (_, t) => [t.DuongDung, t.LieuDung].filter(Boolean).join(', '),
              },
              { title: 'Số ngày', dataIndex: 'SoNgayDung' },
            ])}
          />
          {d.GhiChu && <Typography.Text type="secondary">Lời dặn: {d.GhiChu}</Typography.Text>}
        </Card>
      ))}
    </Flex>
  );
}
