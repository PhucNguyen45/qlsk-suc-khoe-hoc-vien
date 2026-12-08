import { Alert, Card, Col, Empty, Flex, Row, Typography } from 'antd';
import {
  ClockCircleOutlined,
  FileDoneOutlined,
  MedicineBoxOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusTag } from '../../components/StatusTag';
import { formatDate, formatDateTime } from '../../format';
import { useList } from '../../hooks/useList';
import { MUC_DO, TRANG_THAI_DOT, TRANG_THAI_YEU_CAU } from '../../labels';
import type { BenhAn, CanhBao, DotKham, PhieuKhamRow, VTdYeuCau } from '../../types/schema';

/** Chỉ để xem: mọi thao tác khám nằm ở mục Khám bệnh. */
export function BacSiTongQuan() {
  const navigate = useNavigate();
  const canhBao = useQuery({ queryKey: ['canh-bao'], queryFn: () => api<CanhBao>('/canh-bao') });
  const dotKham = useList<DotKham>('dot-kham', '/dot-kham');
  const dotSapToi = dotKham.data?.filter((d) => ['DA_GUI', 'DANG_KHAM'].includes(d.TrangThai));
  const yeuCau = useList<VTdYeuCau>('yeu-cau', '/yeu-cau?size=100');
  const benhAn = useList<BenhAn>('benh-an', '/benh-an?trangThai=DANG_DIEU_TRI&size=100');
  const phieu = useList<PhieuKhamRow>('phieu-kham', '/phieu-kham?size=100');
  const dem = (...tt: string[]) => yeuCau.data?.filter((y) => tt.includes(y.TrangThai)).length;
  const choTiepNhan = dem('DA_GUI');
  const dangCho = yeuCau.data
    ?.filter((y) => ['DA_GUI', 'DA_TIEP_NHAN', 'DANG_KHAM'].includes(y.TrangThai))
    // Khẩn lên trước, rồi theo thứ tự chờ lâu nhất
    .sort(
      (a, b) =>
        Number(b.MucDo === 'KHAN') - Number(a.MucDo === 'KHAN') ||
        a.NgayTao.localeCompare(b.NgayTao),
    );

  return (
    <Row gutter={[16, 16]}>
      {/* Giám sát dịch (mục 6.4): nhiều ca cùng nhóm bệnh ở một tiểu đoàn */}
      {canhBao.data?.cumBenh?.map((c) => (
        <Col key={`${c.TenTieuDoan}-${c.NhomBenh}`} span={24}>
          <Alert
            type="error"
            showIcon
            title={`${c.TenTieuDoan}: ${c.SoCa} học viên mắc "${c.NhomBenh}" trong 3 ngày`}
          />
        </Col>
      ))}
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Chờ tiếp nhận"
          value={choTiepNhan}
          attention={!!choTiepNhan}
          icon={<ClockCircleOutlined />}
          onClick={() => navigate('/kham-benh')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đang khám"
          value={dem('DA_TIEP_NHAN', 'DANG_KHAM')}
          icon={<MedicineBoxOutlined />}
          onClick={() => navigate('/kham-benh')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Đang điều trị nội trú"
          value={benhAn.data?.length}
          icon={<ProfileOutlined />}
          onClick={() => navigate('/benh-an')}
        />
      </Col>
      <Col xs={24} sm={12} xl={6}>
        <StatCard
          label="Phiếu định kỳ cần nhập"
          value={phieu.data?.filter((p) => ['DANG_KHAM', 'TRA_LAI'].includes(p.TrangThai)).length}
          icon={<FileDoneOutlined />}
          onClick={() => navigate('/phieu-kham')}
        />
      </Col>
      <Col span={24}>
        <Card title="Yêu cầu khám đang chờ xử lý">
          {dangCho?.length === 0 && <Empty description="Không có yêu cầu nào đang chờ" />}
          <Flex vertical gap={12}>
            {dangCho?.map((y) => (
              <Flex key={y.ID_YC} justify="space-between" align="center" wrap gap={8}>
                <div>
                  <Typography.Text strong>{y.HoTen}</Typography.Text>
                  <br />
                  <Typography.Text type="secondary">{formatDateTime(y.NgayTao)}</Typography.Text>
                </div>
                <Flex gap={4}>
                  <StatusTag map={MUC_DO} value={y.MucDo} />
                  <StatusTag map={TRANG_THAI_YEU_CAU} value={y.TrangThai} />
                </Flex>
              </Flex>
            ))}
          </Flex>
        </Card>
      </Col>
      <Col span={24}>
        <Card title="Đợt khám định kỳ">
          {dotSapToi?.length === 0 && <Empty description="Chưa có đợt khám nào được gửi lịch" />}
          <Flex vertical gap={12}>
            {dotSapToi?.map((d) => (
              <Flex key={d.ID_DK} justify="space-between" align="center" wrap gap={8}>
                <div>
                  <Typography.Text strong>{d.TenDot}</Typography.Text>
                  <br />
                  <Typography.Text type="secondary">
                    {formatDate(d.NgayBatDau)} đến {formatDate(d.NgayKetThuc)}
                  </Typography.Text>
                </div>
                <StatusTag map={TRANG_THAI_DOT} value={d.TrangThai} />
              </Flex>
            ))}
          </Flex>
        </Card>
      </Col>
    </Row>
  );
}
