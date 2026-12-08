import { useState } from 'react';
import { Card, Col, Empty, Flex, Row, Select, Skeleton, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { BarList } from '../components/charts/BarList';
import { coSapXep } from '../components/sapXep';
import { StatCard } from '../components/StatCard';
import { useList } from '../hooks/useList';
import type { BaoCaoTongHop, DotKham } from '../types/schema';
import { InBaoCao } from './InBaoCao';

type Dong = BaoCaoTongHop['donVi'][number] & { donVi: string };
const LOAI = [1, 2, 3, 4, 5, 6] as const;

const cot: ColumnsType<Dong> = [
  { title: 'Đơn vị', dataIndex: 'donVi' },
  { title: 'Quân số', dataIndex: 'TongQS' },
  { title: 'Đã khám', dataIndex: 'DaKham' },
  ...LOAI.map((i) => ({ title: `Loại ${i}`, dataIndex: `Loai${i}` })),
];

function SoLieuDot({ soLieu }: { soLieu: BaoCaoTongHop }) {
  const dong: Dong[] = soLieu.donVi.map((r) => ({
    ...r,
    donVi: `${r.TenTieuDoan} - ${r.TenDonVi}`,
  }));
  const tong = (k: 'TongQS' | 'DaKham' | `Loai${(typeof LOAI)[number]}`) =>
    dong.reduce((s, r) => s + r[k], 0);
  return (
    <>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <StatCard label="Quân số" value={tong('TongQS')} icon={<TeamOutlined />} />
        </Col>
        <Col xs={24} md={8}>
          <StatCard
            label="Đã khám (phiếu đã duyệt)"
            value={tong('DaKham')}
            icon={<CheckCircleOutlined />}
          />
        </Col>
        <Col xs={24} md={8}>
          <StatCard
            label="Chưa khám"
            value={tong('TongQS') - tong('DaKham')}
            icon={<ClockCircleOutlined />}
          />
        </Col>
      </Row>
      <Card title="Học viên theo loại sức khỏe">
        <BarList
          data={LOAI.map((i) => ({ label: `Loại ${i}`, value: tong(`Loai${i}`) }))}
          unit="học viên"
        />
      </Card>
      <Card title="Số liệu theo đơn vị">
        <Table<Dong>
          rowKey="donVi"
          size="small"
          pagination={false}
          scroll={{ x: 720 }}
          dataSource={dong}
          columns={coSapXep(cot)}
        />
      </Card>
    </>
  );
}

/** Mọi số liệu trên tab, cả bản in, đều theo đợt đang chọn. */
export function BaoCaoDinhKy() {
  const { user } = useAuth();
  const dot = useList<DotKham>('dot-kham', '/dot-kham');
  const [chon, setChon] = useState<number>();
  // Mặc định đợt đã đóng gần nhất: đợt có số liệu trọn vẹn
  const idDk = chon ?? (dot.data?.find((d) => d.TrangThai === 'DA_DONG') ?? dot.data?.[0])?.ID_DK;
  const q = useQuery({
    queryKey: ['bc-tong-hop', idDk],
    queryFn: () => api<BaoCaoTongHop>(`/bao-cao/tong-hop?idDk=${idDk}`),
    enabled: !!idDk,
  });
  const soLieu = q.data?.donVi ? q.data : undefined;

  return (
    <Flex vertical gap={16}>
      <Flex justify="space-between" wrap gap={12}>
        <Select
          aria-label="Đợt khám"
          style={{ minWidth: 340 }}
          value={idDk}
          onChange={setChon}
          loading={dot.isLoading}
          placeholder="Chọn đợt khám"
          options={dot.data?.map((d) => ({ value: d.ID_DK, label: d.TenDot }))}
        />
        {user?.vaiTro === 'VAN_THU' && soLieu && <InBaoCao soLieu={soLieu} />}
      </Flex>
      {soLieu ? (
        <SoLieuDot soLieu={soLieu} />
      ) : dot.data?.length === 0 ? (
        <Empty description="Chưa có đợt khám" />
      ) : (
        <Skeleton active />
      )}
    </Flex>
  );
}
