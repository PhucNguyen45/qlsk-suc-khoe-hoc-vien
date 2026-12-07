import { Card, Col, Empty, Flex, Row, Typography } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  RollbackOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { XAC_NHAN_LICH } from '../../labels';
import type { VTdLichDotKham, VTdYeuCau } from '../../types/schema';
import { XacNhanLich } from '../XacNhanLich';

export function QuanYTongQuan() {
  const navigate = useNavigate();
  const lich = useList<VTdLichDotKham>('lich', '/lich/cua-toi');
  const yeuCau = useList<VTdYeuCau>('yeu-cau', '/yeu-cau?size=100');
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
        <Card title="Lịch khám của tiểu đoàn">
          {lich.data?.length === 0 && <Empty description="Chưa có lịch khám" />}
          <Flex vertical gap={12}>
            {lich.data?.map((l) => (
              <Flex key={l.ID_LICH} justify="space-between" align="center" wrap gap={8}>
                <div>
                  <Typography.Text strong>{l.TenDot}</Typography.Text>
                  <br />
                  <Typography.Text type="secondary">
                    {formatDateTime(l.NgayGioKham)}
                  </Typography.Text>
                </div>
                <Flex align="center" gap={8}>
                  <StatusTag map={XAC_NHAN_LICH} value={l.TrangThaiXacNhan} />
                  {l.TrangThaiXacNhan === 'CHO_XAC_NHAN' && <XacNhanLich idLich={l.ID_LICH} />}
                </Flex>
              </Flex>
            ))}
          </Flex>
        </Card>
      </Col>
    </Row>
  );
}
