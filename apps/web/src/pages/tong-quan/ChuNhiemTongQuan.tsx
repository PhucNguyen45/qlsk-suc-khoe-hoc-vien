import { Col, Row } from 'antd';
import { AuditOutlined, HeartOutlined, MedicineBoxOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { useList } from '../../hooks/useList';
import type { BaoCaoLoaiSucKhoe, BaoCaoNhomBenh, PhieuKham } from '../../types/schema';
import { BieuDoChuNhiem } from './BieuDoCongViec';

export function ChuNhiemTongQuan() {
  const navigate = useNavigate();
  const choDuyet = useList<PhieuKham>('cho-duyet', '/phieu-kham/cho-duyet');
  const loai = useList<BaoCaoLoaiSucKhoe>('bc-loai', '/bao-cao/loai-suc-khoe');
  const nhom = useList<BaoCaoNhomBenh>('bc-nhom', '/bao-cao/nhom-benh');

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8}>
        <StatCard
          label="Phiếu chờ duyệt"
          value={choDuyet.data?.length}
          attention={!!choDuyet.data?.length}
          icon={<AuditOutlined />}
          onClick={() => navigate('/duyet')}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Phiếu đã phân loại"
          value={loai.data?.reduce((s, r) => s + r.SoHocVien, 0)}
          icon={<HeartOutlined />}
          onClick={() => navigate('/bao-cao')}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Lượt khám"
          value={nhom.data?.reduce((s, r) => s + r.SoLuotKham, 0)}
          icon={<MedicineBoxOutlined />}
          onClick={() => navigate('/bao-cao')}
        />
      </Col>
      <BieuDoChuNhiem />
    </Row>
  );
}
