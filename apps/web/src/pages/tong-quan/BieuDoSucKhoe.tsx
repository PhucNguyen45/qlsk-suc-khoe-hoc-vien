import { Card, Skeleton } from 'antd';
import { theoNhomBenh } from '../../components/charts/aggregate';
import { BarList } from '../../components/charts/BarList';
import { useList } from '../../hooks/useList';
import type { BaoCaoNhomBenh } from '../../types/schema';

export function BieuDoNhomBenh() {
  const nhom = useList<BaoCaoNhomBenh>('bc-nhom', '/bao-cao/nhom-benh');
  return (
    <Card title="Lượt khám theo nhóm bệnh">
      {nhom.data ? <BarList data={theoNhomBenh(nhom.data)} unit="lượt" /> : <Skeleton active />}
    </Card>
  );
}
