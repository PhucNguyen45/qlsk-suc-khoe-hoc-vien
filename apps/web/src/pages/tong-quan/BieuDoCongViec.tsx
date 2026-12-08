import { Card, Col, Skeleton } from 'antd';
import { Donut, type Phan } from '../../components/charts/Donut';
import { useList } from '../../hooks/useList';
import { TRANG_THAI_DOT, TRANG_THAI_GIAY, type Label } from '../../labels';
import type { CaDieuTri, DotKham, GiayChuyen } from '../../types/schema';

/** Đếm theo mã trạng thái, giữ thứ tự và đủ mọi trạng thái để màu không đổi chỗ. */
function theoTrangThai(rows: { TrangThai: string }[], map: Record<string, Label>): Phan[] {
  return Object.entries(map).map(([ma, { text }]) => ({
    label: text,
    value: rows.filter((r) => r.TrangThai === ma).length,
  }));
}

function The({ title, data, unit }: { title: string; data?: Phan[]; unit: string }) {
  return (
    <Col xs={24} xl={12}>
      <Card title={title} style={{ height: '100%' }}>
        {data ? <Donut data={data} unit={unit} /> : <Skeleton active />}
      </Card>
    </Col>
  );
}

function GiayTheoTrangThai() {
  const giay = useList<GiayChuyen>('chuyen-tuyen', '/chuyen-tuyen?size=100');
  return (
    <The
      title="Giấy chuyển tuyến theo trạng thái"
      unit="giấy"
      data={giay.data && theoTrangThai(giay.data, TRANG_THAI_GIAY)}
    />
  );
}

export function BieuDoVanThu() {
  const dot = useList<DotKham>('dot-kham', '/dot-kham');
  return (
    <>
      <The
        title="Đợt khám theo trạng thái"
        unit="đợt"
        data={dot.data && theoTrangThai(dot.data, TRANG_THAI_DOT)}
      />
      <GiayTheoTrangThai />
    </>
  );
}

export function BieuDoChuNhiem() {
  const ca = useList<CaDieuTri>('ca-dieu-tri', '/bao-cao/ca-dieu-tri');
  const tieuDoan = [...new Set(ca.data?.map((c) => c.TenTieuDoan))].sort();
  return (
    <>
      <The
        title="Ca đang điều trị theo tiểu đoàn"
        unit="ca"
        data={
          ca.data &&
          tieuDoan.map((td) => ({
            label: td,
            value: ca.data.filter((c) => c.TenTieuDoan === td).length,
          }))
        }
      />
      <GiayTheoTrangThai />
    </>
  );
}
