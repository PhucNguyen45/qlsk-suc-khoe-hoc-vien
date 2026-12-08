import { Col, Row } from 'antd';
import { CalendarOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { useList } from '../../hooks/useList';
import type { DotKham } from '../../types/schema';
import { BieuDoVanThu } from './BieuDoCongViec';

export function VanThuTongQuan() {
  const navigate = useNavigate();
  const dotKham = useList<DotKham>('dot-kham', '/dot-kham');
  const hocVien = useQuery({
    queryKey: ['hoc-vien', '/hoc-vien/dem'],
    queryFn: () => api<{ tong: number }>('/hoc-vien/dem'),
  });
  const chuaGui = dotKham.data?.filter((d) => d.TrangThai === 'NHAP').length;
  const choXacNhan = dotKham.data
    ?.filter((d) => d.TrangThai !== 'DA_DONG')
    .reduce((s, d) => s + d.SoLich - d.SoXacNhan, 0);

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
          label="Lịch chờ tiểu đoàn xác nhận"
          value={choXacNhan}
          attention={!!choXacNhan}
          icon={<ClockCircleOutlined />}
          onClick={() => navigate('/dot-kham')}
        />
      </Col>
      <Col xs={24} md={8}>
        <StatCard
          label="Hồ sơ học viên"
          value={hocVien.data?.tong}
          icon={<TeamOutlined />}
          onClick={() => navigate('/hoc-vien')}
        />
      </Col>
      <BieuDoVanThu />
    </Row>
  );
}
