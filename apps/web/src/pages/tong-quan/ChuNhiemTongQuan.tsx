import { Col, Row } from 'antd';
import { AlertOutlined, AuditOutlined, ProfileOutlined, SendOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { useList } from '../../hooks/useList';
import type { CaDieuTri, CanhBao, GiayChuyen, PhieuKham } from '../../types/schema';
import { BieuDoChuNhiem } from './BieuDoCongViec';

/** Chỉ để xem: bấm thẻ để sang đúng trang xử lý. */
export function ChuNhiemTongQuan() {
  const navigate = useNavigate();
  const phieu = useList<PhieuKham>('cho-duyet', '/phieu-kham/cho-duyet');
  const giay = useList<GiayChuyen>('chuyen-tuyen', '/chuyen-tuyen?trangThai=CHO_DUYET&size=100');
  const ca = useList<CaDieuTri>('ca-dieu-tri', '/bao-cao/ca-dieu-tri');
  const canhBao = useQuery({ queryKey: ['canh-bao'], queryFn: () => api<CanhBao>('/canh-bao') });
  const quaHan = canhBao.data?.quaHan?.length;

  const the = [
    {
      label: 'Phiếu khám chờ duyệt',
      value: phieu.data?.length,
      den: '/phieu-kham',
      icon: <AuditOutlined />,
      gap: true,
    },
    {
      label: 'Giấy chuyển tuyến chờ duyệt',
      value: giay.data?.length,
      den: '/chuyen-tuyen',
      icon: <SendOutlined />,
      gap: true,
    },
    {
      label: 'Yêu cầu quá hạn tiếp nhận',
      value: quaHan,
      den: '/canh-bao',
      icon: <AlertOutlined />,
      gap: true,
    },
    {
      label: 'Ca đang điều trị',
      value: ca.data?.length,
      den: '/benh-an',
      icon: <ProfileOutlined />,
      gap: false,
    },
  ];

  return (
    <Row gutter={[16, 16]}>
      {the.map((t) => (
        <Col key={t.label} xs={24} md={12} xl={6}>
          <StatCard
            label={t.label}
            value={t.value}
            attention={t.gap && !!t.value}
            icon={t.icon}
            onClick={() => navigate(t.den)}
          />
        </Col>
      ))}
      <BieuDoChuNhiem />
    </Row>
  );
}
