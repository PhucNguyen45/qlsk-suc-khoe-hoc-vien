import { Col, Row } from 'antd';
import { CalendarOutlined, SendOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { useList } from '../../hooks/useList';
import type { DotKham, VTdHocVien } from '../../types/schema';
import { BieuDoSucKhoe } from './BieuDoSucKhoe';

export function VanThuTongQuan() {
  const navigate = useNavigate();
  const dotKham = useList<DotKham>('dot-kham', '/dot-kham');
  // API không trả tổng số: đếm trong một trang 100 dòng
  const hocVien = useList<VTdHocVien>('hoc-vien', '/hoc-vien?size=100');
  const dem = (tt: string) => dotKham.data?.filter((d) => d.TrangThai === tt).length;
  const chuaGui = dem('NHAP');
  const soHocVien = hocVien.data?.length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={8}>
        <StatCard
          label="Đợt chưa gửi lịch"
          value={chuaGui}
          attention={!!chuaGui}
          icon={<CalendarOutlined />}
          onClick={() => navigate('/dot-kham')}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Đợt đã gửi lịch"
          value={dem('DA_GUI')}
          icon={<SendOutlined />}
          onClick={() => navigate('/dot-kham')}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Hồ sơ học viên"
          value={soHocVien === 100 ? '100+' : soHocVien}
          icon={<TeamOutlined />}
          onClick={() => navigate('/hoc-vien')}
        />
      </Col>
      <BieuDoSucKhoe />
    </Row>
  );
}
