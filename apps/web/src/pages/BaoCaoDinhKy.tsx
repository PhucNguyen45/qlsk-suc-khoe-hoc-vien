import { useState } from 'react';
import {
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Skeleton,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useApiAction } from '../api/mutate';
import { formatDateTime } from '../format';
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

type Cap = 'td' | 'dd' | 'lop';
const CAP: { value: Cap; label: string }[] = [
  { value: 'td', label: 'Tiểu đoàn' },
  { value: 'dd', label: 'Đại đội' },
  { value: 'lop', label: 'Lớp' },
];

/** Cộng dồn các lớp lên đơn vị cấp trên đã chọn. */
function gopTheo(rows: BaoCaoTongHop['donVi'], cap: Cap): Dong[] {
  const gop = new Map<string, Dong>();
  for (const r of rows) {
    const ten = [
      r.TenTieuDoan,
      cap !== 'td' && r.TenDaiDoi,
      // Học viên biên chế thẳng ở đại đội thì tên đơn vị chính là đại đội
      cap === 'lop' && r.TenDonVi,
    ]
      .filter(Boolean)
      .join(' - ');
    const co = gop.get(ten);
    if (!co) gop.set(ten, { ...r, donVi: ten });
    else {
      for (const k of ['TongQS', 'DaKham', ...LOAI.map((i) => `Loai${i}` as const)] as const) {
        co[k] += r[k];
      }
    }
  }
  return [...gop.values()];
}

function SoLieuDot({ soLieu }: { soLieu: BaoCaoTongHop }) {
  const [cap, setCap] = useState<Cap>('lop');
  const dong = gopTheo(soLieu.donVi, cap);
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
      <Card
        title="Số liệu theo đơn vị"
        extra={<Segmented<Cap> value={cap} onChange={setCap} options={CAP} />}
      >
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

function DuyetBaoCao({ idDk }: { idDk: number }) {
  const mut = useApiAction<void>({
    method: 'POST',
    path: () => `/bao-cao/tong-hop/${idDk}/duyet`,
    invalidate: ['bc-tong-hop'],
    successText: 'Đã duyệt báo cáo',
  });
  return (
    <Popconfirm
      title="Duyệt báo cáo của đợt này?"
      okText="Duyệt"
      cancelText="Không"
      onConfirm={() => mut.mutate()}
    >
      <Button type="primary" loading={mut.isPending}>
        Duyệt báo cáo
      </Button>
    </Popconfirm>
  );
}

/** Mọi số liệu trên tab, cả bản in, đều theo đợt đang chọn. */
export function BaoCaoDinhKy() {
  const { user } = useAuth();
  const dot = useList<DotKham>('dot-kham', '/dot-kham');
  const [chon, setChon] = useState<number>();
  // Mặc định đợt đã đóng gần nhất: đợt có số liệu trọn vẹn
  const daDong = dot.data
    ?.filter((d) => d.TrangThai === 'DA_DONG')
    .sort((a, b) => b.NgayKetThuc.localeCompare(a.NgayKetThuc));
  const idDk = chon ?? (daDong?.[0] ?? dot.data?.[0])?.ID_DK;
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
        {soLieu && idDk && (
          <Flex gap={12} align="center" wrap>
            {soLieu.duyet ? (
              <Tag color="green">
                Đã duyệt: {soLieu.duyet.HoTen}, {formatDateTime(soLieu.duyet.ThoiDiem)}
              </Tag>
            ) : (
              user?.vaiTro === 'CHU_NHIEM' &&
              daDong?.some((d) => d.ID_DK === idDk) && <DuyetBaoCao idDk={idDk} />
            )}
            {user?.vaiTro === 'VAN_THU' && <InBaoCao soLieu={soLieu} />}
          </Flex>
        )}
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
