import { useState } from 'react';
import { Button, Card, Col, Empty, Flex, Row, Typography } from 'antd';
import {
  AlertOutlined,
  InboxOutlined,
  MedicineBoxOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { StatusTag } from '../../components/StatusTag';
import { formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { MUC_DO, TRANG_THAI_YEU_CAU } from '../../labels';
import type { VTdYeuCau } from '../../types/schema';
import { ChiTietYeuCau } from '../yeu-cau/ChiTietYeuCau';
import { ThaoTacYeuCau } from '../yeu-cau/ThaoTacYeuCau';

const DANG_MO = ['DA_GUI', 'DA_TIEP_NHAN', 'DANG_KHAM'];

export function BacSiTongQuan() {
  const navigate = useNavigate();
  const [dangXem, setDangXem] = useState<number | null>(null);
  const yeuCau = useList<VTdYeuCau>('yeu-cau', '/yeu-cau?size=100');
  const dem = (tt: string) => yeuCau.data?.filter((y) => y.TrangThai === tt).length;
  // Máy chủ đã xếp yêu cầu khẩn lên đầu, rồi đến yêu cầu chờ lâu nhất
  const dangMo = yeuCau.data?.filter((y) => DANG_MO.includes(y.TrangThai));
  const khan = dangMo?.filter((y) => y.MucDo === 'KHAN').length;
  const choTiepNhan = dem('DA_GUI');
  const denHangDoi = () => navigate('/hang-doi');

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Khẩn đang chờ"
          value={khan}
          attention={!!khan}
          icon={<AlertOutlined />}
          onClick={denHangDoi}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Chờ tiếp nhận"
          value={choTiepNhan}
          attention={!!choTiepNhan}
          icon={<InboxOutlined />}
          onClick={denHangDoi}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đã tiếp nhận"
          value={dem('DA_TIEP_NHAN')}
          icon={<UserSwitchOutlined />}
          onClick={denHangDoi}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đang khám"
          value={dem('DANG_KHAM')}
          icon={<MedicineBoxOutlined />}
          onClick={denHangDoi}
        />
      </Col>
      <Col span={24}>
        <Card title="Việc cần làm">
          {dangMo?.length === 0 && <Empty description="Không còn yêu cầu nào đang chờ" />}
          <Flex vertical gap={12}>
            {dangMo?.slice(0, 8).map((y) => (
              <Flex key={y.ID_YC} justify="space-between" align="center" wrap gap={8}>
                <div>
                  <Button type="link" style={{ padding: 0 }} onClick={() => setDangXem(y.ID_YC)}>
                    {y.HoTen}
                  </Button>
                  <br />
                  <Typography.Text type="secondary">
                    Lập lúc {formatDateTime(y.NgayTao)}
                  </Typography.Text>
                </div>
                <Flex align="center" gap={8} wrap>
                  <StatusTag map={MUC_DO} value={y.MucDo} />
                  <StatusTag map={TRANG_THAI_YEU_CAU} value={y.TrangThai} />
                  <ThaoTacYeuCau yeuCau={y} quanYTd={false} />
                </Flex>
              </Flex>
            ))}
          </Flex>
        </Card>
      </Col>
      <ChiTietYeuCau idYc={dangXem} quanYTd={false} onClose={() => setDangXem(null)} />
    </Row>
  );
}
