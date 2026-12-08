import { Card, Skeleton } from 'antd';
import { theoLoaiSucKhoe, theoNhomBenh } from '../../components/charts/aggregate';
import { BarList } from '../../components/charts/BarList';
import { useList } from '../../hooks/useList';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh } from '../../types/schema';

export function BieuDoLoaiSucKhoe() {
  const loai = useList<BaoCaoLoaiSucKhoe>('bc-loai', '/bao-cao/loai-suc-khoe');
  return (
    <Card title="Học viên theo loại sức khỏe (phiếu đã duyệt)">
      {loai.data ? (
        <BarList data={theoLoaiSucKhoe(loai.data)} unit="học viên" />
      ) : (
        <Skeleton active />
      )}
    </Card>
  );
}

export function BieuDoNhomBenh() {
  const nhom = useList<BaoCaoNhomBenh>('bc-nhom', '/bao-cao/nhom-benh');
  return (
    <Card title="Lượt khám theo nhóm bệnh">
      {nhom.data ? <BarList data={theoNhomBenh(nhom.data)} unit="lượt" /> : <Skeleton active />}
    </Card>
  );
}
