import { Card, Col, Skeleton } from 'antd';
import { theoLoaiSucKhoe, theoNhomBenh } from '../../components/charts/aggregate';
import { BarList } from '../../components/charts/BarList';
import { useList } from '../../hooks/useList';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh } from '../../types/schema';

/** Hai biểu đồ dùng chung cho tổng quan và trang báo cáo (văn thư, chủ nhiệm). */
export function BieuDoSucKhoe() {
  const loai = useList<BaoCaoLoaiSucKhoe>('bc-loai', '/bao-cao/loai-suc-khoe');
  const nhom = useList<BaoCaoNhomBenh>('bc-nhom', '/bao-cao/nhom-benh');
  return (
    <>
      <Col xs={24} lg={12}>
        <Card title="Học viên theo loại sức khỏe (phiếu đã duyệt)" style={{ height: '100%' }}>
          {loai.data ? (
            <BarList data={theoLoaiSucKhoe(loai.data)} unit="học viên" />
          ) : (
            <Skeleton active />
          )}
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title="Lượt khám theo nhóm bệnh" style={{ height: '100%' }}>
          {nhom.data ? <BarList data={theoNhomBenh(nhom.data)} unit="lượt" /> : <Skeleton active />}
        </Card>
      </Col>
    </>
  );
}
