import { Card, Col, Empty, Flex, Row, Tag, Typography } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  RollbackOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { formatDate } from '../../format';
import { useList } from '../../hooks/useList';
import type { HocVienTheoDoi, VTdLichDotKham, VTdYeuCau } from '../../types/schema';

export function QuanYTongQuan() {
  const navigate = useNavigate();
  const lich = useList<VTdLichDotKham>('lich', '/lich/cua-toi');
  const yeuCau = useList<VTdYeuCau>('yeu-cau', '/yeu-cau?size=100');
  const theoDoi = useList<HocVienTheoDoi>('yeu-cau', '/yeu-cau/theo-doi');
  const dem = (...tt: string[]) => yeuCau.data?.filter((y) => tt.includes(y.TrangThai)).length;
  const choXacNhan = lich.data?.filter((l) => l.TrangThaiXacNhan === 'CHO_XAC_NHAN').length;
  const traLai = dem('TRA_LAI');

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Lịch chờ xác nhận"
          value={choXacNhan}
          attention={!!choXacNhan}
          icon={<CalendarOutlined />}
          onClick={() => navigate('/lich')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Yêu cầu bị trả lại"
          value={traLai}
          attention={!!traLai}
          icon={<RollbackOutlined />}
          onClick={() => navigate('/yeu-cau')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đang được xử lý"
          value={dem('DA_GUI', 'DA_TIEP_NHAN', 'DANG_KHAM')}
          icon={<ClockCircleOutlined />}
          onClick={() => navigate('/yeu-cau')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đã có kết quả"
          value={dem('DA_CO_KET_QUA')}
          icon={<CheckCircleOutlined />}
          onClick={() => navigate('/yeu-cau')}
        />
      </Col>
      <Col span={24}>
        <Card title="Học viên cần theo dõi (30 ngày qua)">
          {theoDoi.data?.length === 0 && <Empty description="Không có học viên nào" />}
          <Flex vertical gap={12}>
            {theoDoi.data?.map((d, i) => (
              <Flex key={i} justify="space-between" align="center" wrap gap={8}>
                <div>
                  <Typography.Text strong>{d.HoTen}</Typography.Text> · {d.NoiDung}
                  <br />
                  <Typography.Text type="secondary">
                    {formatDate(d.Ngay)}
                    {d.LoiDan ? ` · ${d.LoiDan}` : ''}
                  </Typography.Text>
                </div>
                <Tag color={d.Loai === 'TUYEN_TREN' ? 'purple' : 'gold'}>
                  {d.Loai === 'TUYEN_TREN' ? 'Kết quả tuyến trên' : 'Cần theo dõi'}
                </Tag>
              </Flex>
            ))}
          </Flex>
        </Card>
      </Col>
    </Row>
  );
}
